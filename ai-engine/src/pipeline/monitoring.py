"""Classroom monitoring pipeline combining capture, pose tracking, and analytics."""

from __future__ import annotations

import os
import time
from dataclasses import dataclass
from pathlib import Path
from typing import Any

import cv2

from src.analytics.event_store import CsvEventStore
from src.analytics.summary import ActivitySummaryTracker
from src.capture.camera import VideoCaptureSource
from src.classification.activity import classify_activity
from src.config import EngineConfig
from src.tracking.pose_tracker import PoseTracker


_ACTIVITY_COLORS: dict[str, tuple[int, int, int]] = {
    "sitting": (0, 255, 0),
    "standing": (0, 0, 255),
    "unknown": (200, 200, 200),
}


@dataclass
class FrameMetrics:
    """Per-frame counts returned by ClassroomMonitoringPipeline.process_frame."""

    detected_people: int
    sitting_count: int
    standing_count: int
    unknown_count: int


class ClassroomMonitoringPipeline:
    """End-to-end real-time classroom activity monitoring pipeline."""

    def __init__(
        self,
        config: EngineConfig | None = None,
        tracker: PoseTracker | None = None,
        event_store: CsvEventStore | None = None,
    ) -> None:
        self.config = config or EngineConfig()
        self.tracker = tracker or PoseTracker(
            model_path=self.config.pose_model_path,
            confidence=self.config.confidence,
            tracker_config=self.config.tracker_config,
            imgsz=self.config.imgsz,
            detection_model_path=self.config.detection_model_path,
        )
        self.event_store = event_store or CsvEventStore(
            self.config.event_file,
            camera_id=self.config.camera_id,
            session_id=self.config.session_id,
        )
        self.summary_tracker = ActivitySummaryTracker(
            summary_interval=self.config.summary_interval,
            summary_intervals=self.config.summary_intervals,
        )
        self.last_status: dict[int, str] = {}
        self.session_start: float = time.time()
        self.last_frame_time: float = self.session_start

    def process_frame(self, frame: Any, now: float | None = None) -> FrameMetrics:
        """Process a single BGR frame, update state/events, and annotate."""
        current_time = now if now is not None else time.time()
        delta = min(max(current_time - self.last_frame_time, 0.0), 1.0)
        self.last_frame_time = current_time

        tracked_people = self.tracker.track_frame(frame)

        detected_people = 0
        sitting_count = 0
        standing_count = 0
        unknown_count = 0

        for person in tracked_people:
            detected_people += 1
            activity = classify_activity(
                person.keypoints,
                person.scores,
                keypoint_confidence=self.config.keypoint_confidence,
                standing_threshold=self.config.standing_angle_threshold,
                sitting_threshold=self.config.sitting_angle_threshold,
                bbox=person.bbox,
            )

            if activity == "sitting":
                sitting_count += 1
            elif activity == "standing":
                standing_count += 1
            else:
                unknown_count += 1

            previous = self.last_status.get(person.person_id)
            if previous != activity:
                if activity != "unknown":
                    self.event_store.save_event(
                        person.person_id,
                        activity,
                        "activity_changed",
                        confidence=person.confidence,
                    )
                self.last_status[person.person_id] = activity

            self.summary_tracker.add_activity_duration(activity, delta)

            x1, y1, x2, y2 = person.bbox
            label_color = _ACTIVITY_COLORS.get(activity, _ACTIVITY_COLORS["unknown"])
            cv2.rectangle(frame, (x1, y1), (x2, y2), (255, 0, 0), 2)
            cv2.putText(
                frame,
                f"ID {person.person_id}: {activity}",
                (x1, max(y1 - 6, 15)),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.4,
                label_color,
                1,
                cv2.LINE_AA,
            )

        self.summary_tracker.record_snapshot(current_time, detected_people)

        metrics = FrameMetrics(
            detected_people=detected_people,
            sitting_count=sitting_count,
            standing_count=standing_count,
            unknown_count=unknown_count,
        )

        self._draw_dashboard_overlay(frame, metrics)
        if self.config.latest_frame_path is not None:
            self._write_frame_snapshot(frame, self.config.latest_frame_path)

        self.summary_tracker.check_due_summaries(current_time, self.session_start)
        return metrics

    @staticmethod
    def _write_frame_snapshot(frame: Any, target_path: Path) -> None:
        target_path.parent.mkdir(parents=True, exist_ok=True)
        tmp_path = target_path.with_suffix(".tmp.jpg")
        if not cv2.imwrite(str(tmp_path), frame):
            return
        for _ in range(3):
            try:
                os.replace(tmp_path, target_path)
                return
            except PermissionError:
                time.sleep(0.005)
        # Skip snapshot update if a reader holds a transient Windows file lock

    @staticmethod
    def _draw_dashboard_overlay(frame: Any, metrics: FrameMetrics) -> None:
        cv2.putText(
            frame,
            f"People: {metrics.detected_people}",
            (20, 35),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.8,
            (255, 255, 255),
            2,
        )
        cv2.putText(
            frame,
            f"Sitting: {metrics.sitting_count}",
            (20, 70),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.7,
            (0, 255, 0),
            2,
        )
        cv2.putText(
            frame,
            f"Standing: {metrics.standing_count}",
            (20, 105),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.7,
            _ACTIVITY_COLORS["standing"],
            2,
        )
        cv2.putText(
            frame,
            f"Unknown: {metrics.unknown_count}",
            (20, 140),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.7,
            (200, 200, 200),
            2,
        )

    def run(self, max_frames: int | None = None) -> None:
        """Run live monitoring loop from the configured video source."""
        print("Classroom monitoring started.")
        if not self.config.headless:
            print("Press Q to exit.")

        frame_count = 0
        with VideoCaptureSource(self.config.camera_source) as capture:
            while True:
                success, frame = capture.read()
                if not success:
                    break

                self.process_frame(frame)
                frame_count += 1

                if not self.config.headless:
                    cv2.imshow("AI Classroom Monitoring", frame)
                    if cv2.waitKey(1) & 0xFF == ord("q"):
                        break

                if max_frames is not None and frame_count >= max_frames:
                    break

        if not self.config.headless:
            cv2.destroyAllWindows()
