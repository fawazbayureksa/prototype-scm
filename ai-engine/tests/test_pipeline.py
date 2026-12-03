"""Tests for the refactored AI Classroom Monitoring engine."""

from __future__ import annotations

import sys
from pathlib import Path

import cv2
import numpy as np

AI_ENGINE_ROOT = Path(__file__).resolve().parent.parent
if str(AI_ENGINE_ROOT) not in sys.path:
    sys.path.insert(0, str(AI_ENGINE_ROOT))

from src.analytics.event_store import CsvEventStore
from src.analytics.summary import ActivitySummaryTracker
from src.classification.activity import classify_activity
from src.config import ASSETS_DIR, MODELS_DIR, EngineConfig
from src.pipeline.monitoring import ClassroomMonitoringPipeline
from src.pose.keypoints import (
    LEFT_ANKLE,
    LEFT_HIP,
    LEFT_KNEE,
    LEFT_SHOULDER,
    RIGHT_ANKLE,
    RIGHT_HIP,
    RIGHT_KNEE,
    RIGHT_SHOULDER,
    calculate_angle,
)


def test_calculate_angle_right_and_straight() -> None:
    assert round(calculate_angle((0, 1), (0, 0), (1, 0)), 2) == 90.0
    assert round(calculate_angle((0, 0), (0, 1), (0, 2)), 2) == 180.0
    assert calculate_angle((0, 0), (0, 0), (1, 0)) is None


def test_classify_activity_standing_sitting_unknown() -> None:
    keypoints = np.zeros((17, 2), dtype=float)
    scores = np.ones(17, dtype=float)

    # Straight legs (~180 deg) -> standing
    for hip, knee, ankle in ((LEFT_HIP, LEFT_KNEE, LEFT_ANKLE), (RIGHT_HIP, RIGHT_KNEE, RIGHT_ANKLE)):
        keypoints[hip] = (0.0, 0.0)
        keypoints[knee] = (0.0, 10.0)
        keypoints[ankle] = (0.0, 20.0)
    assert classify_activity(keypoints, scores) == "standing"

    # Bent legs (~90 deg) -> sitting
    for hip, knee, ankle in ((LEFT_HIP, LEFT_KNEE, LEFT_ANKLE), (RIGHT_HIP, RIGHT_KNEE, RIGHT_ANKLE)):
        keypoints[hip] = (0.0, 0.0)
        keypoints[knee] = (0.0, 10.0)
        keypoints[ankle] = (10.0, 10.0)
    assert classify_activity(keypoints, scores) == "sitting"

    # Single visible leg still classifies sitting when opposite ankle is occluded
    scores[LEFT_ANKLE] = 0.1
    assert classify_activity(keypoints, scores) == "sitting"

    # Both legs occluded and no bbox -> unknown
    scores[RIGHT_ANKLE] = 0.1
    assert classify_activity(keypoints, scores) == "unknown"

    # Desk-occluded CCTV fallback using torso/bbox proportions
    keypoints[LEFT_SHOULDER] = (50.0, 20.0)
    keypoints[RIGHT_SHOULDER] = (70.0, 20.0)
    keypoints[LEFT_HIP] = (50.0, 80.0)
    keypoints[RIGHT_HIP] = (70.0, 80.0)
    # Compact bbox where torso fills >45% of height -> sitting
    assert classify_activity(keypoints, scores, bbox=(30, 10, 100, 110)) == "sitting"
    # Tall upright bbox where torso is <=36% of height -> standing
    assert classify_activity(keypoints, scores, bbox=(30, 10, 100, 210)) == "standing"

    # Detector-only fallback (no keypoints visible) -> bbox aspect ratio
    zero_scores = np.zeros(17, dtype=float)
    assert classify_activity(keypoints, zero_scores, bbox=(0, 0, 80, 110)) == "sitting"
    assert classify_activity(keypoints, zero_scores, bbox=(0, 0, 60, 150)) == "standing"

    # Front-view foreshortened seated pose: 2D leg angle is ~180 deg, but thigh is foreshortened
    # and torso fills most of a compact bbox -> sitting (not standing)
    front_scores = np.ones(17, dtype=float)
    keypoints[LEFT_SHOULDER] = (50.0, 20.0)
    keypoints[RIGHT_SHOULDER] = (70.0, 20.0)
    keypoints[LEFT_HIP] = (50.0, 70.0)
    keypoints[RIGHT_HIP] = (70.0, 70.0)
    keypoints[LEFT_KNEE] = (50.0, 78.0)
    keypoints[RIGHT_KNEE] = (70.0, 78.0)
    keypoints[LEFT_ANKLE] = (50.0, 100.0)
    keypoints[RIGHT_ANKLE] = (70.0, 100.0)
    assert classify_activity(keypoints, front_scores, bbox=(35, 10, 95, 110)) == "sitting"


def test_csv_event_store(tmp_path: Path) -> None:
    csv_path = tmp_path / "events.csv"
    store = CsvEventStore(csv_path, camera_id="CAM-001", session_id="SESSION-001")
    saved = store.save_event(
        1,
        "sitting",
        "activity_changed",
        timestamp="2026-12-02T10:00:00",
        confidence=0.92,
    )
    store.save_event(
        2,
        "standing",
        "activity_changed",
        timestamp="2026-12-02T10:00:05",
        confidence=0.88,
    )

    assert saved["camera_id"] == "CAM-001"
    assert saved["session_id"] == "SESSION-001"
    assert saved["event_type"] == "activity_changed"
    assert saved["confidence"] == 0.92

    events = store.read_events()
    assert len(events) == 2
    assert events[0]["person_id"] == 1
    assert events[1]["activity"] == "standing"
    assert len(store.read_events(limit=1)) == 1


def test_summary_tracker() -> None:
    tracker = ActivitySummaryTracker(summary_interval=300, summary_intervals=(300, 600))
    tracker.record_snapshot(100.0, 3)
    tracker.record_snapshot(110.0, 5)
    tracker.add_activity_duration("sitting", 4.5)

    summary_5m = tracker.generate_summary(120.0, interval_seconds=300, print_output=False)
    assert summary_5m["interval_seconds"] == 300
    assert summary_5m["average_people"] == 4.0
    assert summary_5m["total_snapshots"] == 2
    assert summary_5m["activity_distribution_seconds"]["sitting"] == 4.5

    due = tracker.check_due_summaries(now=600.0, start_time=0.0, print_output=False)
    assert any(item["interval_seconds"] == 600 for item in due)


def test_pipeline_runs_on_sample_image(tmp_path: Path) -> None:
    sample_image = ASSETS_DIR / "1.jpg"
    pose_model = MODELS_DIR / "yolo11n-pose.pt"
    assert sample_image.exists()
    assert pose_model.exists()

    frame = cv2.imread(str(sample_image))
    assert frame is not None

    config = EngineConfig(
        pose_model_path=pose_model,
        event_file=tmp_path / "test_events.csv",
        headless=True,
    )
    pipeline = ClassroomMonitoringPipeline(config=config)
    metrics = pipeline.process_frame(frame, now=1000.0)
    assert metrics.detected_people >= 0
    assert (tmp_path / "test_events.csv").exists()
