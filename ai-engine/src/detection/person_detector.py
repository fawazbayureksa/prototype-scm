"""YOLO person detection wrapper (yolo11n.pt)."""

from __future__ import annotations

from pathlib import Path
from typing import Any

from ultralytics import YOLO


class PersonDetector:
    """Thin wrapper around YOLO person-only detection."""

    def __init__(self, model_path: str | Path, confidence: float = 0.40) -> None:
        self.model = YOLO(str(model_path))
        self.confidence = confidence

    def detect(self, frame: Any) -> Any:
        return self.model(
            frame,
            classes=[0],
            conf=self.confidence,
            verbose=False,
        )
