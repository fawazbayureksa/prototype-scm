"""YOLO Pose tracking wrapper using ByteTrack."""

from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path
from typing import Any

import numpy as np
from ultralytics import YOLO


@dataclass
class TrackedPerson:
    """A single tracked person with bounding box, confidence, and pose keypoints."""

    person_id: int
    bbox: tuple[int, int, int, int]
    keypoints: np.ndarray
    scores: np.ndarray
    confidence: float | None = None


class PoseTracker:
    """Tracks people and extracts COCO pose keypoints per frame."""

    def __init__(
        self,
        model_path: str | Path,
        confidence: float = 0.40,
        tracker_config: str = "bytetrack.yaml",
    ) -> None:
        self.model = YOLO(str(model_path))
        self.confidence = confidence
        self.tracker_config = tracker_config

    def track_frame(self, frame: Any) -> list[TrackedPerson]:
        results = self.model.track(
            frame,
            persist=True,
            tracker=self.tracker_config,
            classes=[0],
            conf=self.confidence,
            verbose=False,
        )

        if not results:
            return []

        result = results[0]
        if result.boxes is None or result.keypoints is None or result.boxes.id is None:
            return []

        track_ids = result.boxes.id.int().cpu().tolist()
        bboxes = result.boxes.xyxy.int().cpu().tolist()
        confs = (
            result.boxes.conf.float().cpu().tolist()
            if result.boxes.conf is not None
            else [None] * len(track_ids)
        )
        pose_data = result.keypoints.data.cpu().numpy()

        tracked: list[TrackedPerson] = []
        for idx, person_id in enumerate(track_ids):
            x1, y1, x2, y2 = bboxes[idx]
            tracked.append(
                TrackedPerson(
                    person_id=person_id,
                    bbox=(x1, y1, x2, y2),
                    keypoints=pose_data[idx][:, :2],
                    scores=pose_data[idx][:, 2],
                    confidence=round(float(confs[idx]), 4) if confs[idx] is not None else None,
                )
            )
        return tracked
