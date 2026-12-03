"""Configuration for the AI Classroom Monitoring engine."""

from __future__ import annotations

import os
from dataclasses import dataclass
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
MODELS_DIR = BASE_DIR / "models"
ASSETS_DIR = BASE_DIR / "assets"
DATA_DIR = BASE_DIR / "data"


def _parse_camera_source(raw: str) -> int | str:
    return int(raw) if raw.isdigit() else raw


@dataclass(frozen=True)
class EngineConfig:
    """Runtime configuration for the classroom monitoring pipeline."""

    camera_id: str = os.getenv("AI_CAMERA_LABEL", "CAM-001")
    session_id: str = os.getenv("AI_SESSION_ID", "SESSION-001")
    camera_source: int | str = _parse_camera_source(os.getenv("AI_CAMERA_ID", "0"))
    confidence: float = float(os.getenv("AI_CONFIDENCE", "0.14"))
    keypoint_confidence: float = float(os.getenv("AI_KEYPOINT_CONFIDENCE", "0.35"))
    imgsz: int = int(os.getenv("AI_IMGSZ", "960"))
    summary_interval: int = int(os.getenv("AI_SUMMARY_INTERVAL", "300"))
    summary_intervals: tuple[int, ...] = (300, 600)
    pose_model_path: Path = Path(
        os.getenv("AI_POSE_MODEL_PATH", str(MODELS_DIR / "yolo11n-pose.pt"))
    )
    detection_model_path: Path = Path(
        os.getenv("AI_DETECTION_MODEL_PATH", str(MODELS_DIR / "yolo11n.pt"))
    )
    event_file: Path = Path(
        os.getenv("AI_EVENT_FILE", str(DATA_DIR / "classroom_events.csv"))
    )
    latest_frame_path: Path | None = (
        Path(os.getenv("AI_LATEST_FRAME_PATH", str(DATA_DIR / "latest_frame.jpg")))
        if os.getenv("AI_ENABLE_FRAME_SNAPSHOT", "true").lower() in {"1", "true", "yes"}
        else None
    )
    tracker_config: str = os.getenv(
        "AI_TRACKER_CONFIG",
        str(BASE_DIR / "src" / "tracking" / "bytetrack_classroom.yaml"),
    )
    standing_angle_threshold: float = float(
        os.getenv("AI_STANDING_ANGLE_THRESHOLD", "150.0")
    )
    sitting_angle_threshold: float = float(
        os.getenv("AI_SITTING_ANGLE_THRESHOLD", "125.0")
    )
    headless: bool = os.getenv("AI_HEADLESS", "false").lower() in {"1", "true", "yes"}
