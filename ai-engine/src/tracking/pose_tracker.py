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


def _compute_iou(box_a: tuple[int, int, int, int], box_b: tuple[int, int, int, int]) -> float:
    """Compute Intersection-over-Union between two xyxy bounding boxes."""
    ix1 = max(box_a[0], box_b[0])
    iy1 = max(box_a[1], box_b[1])
    ix2 = min(box_a[2], box_b[2])
    iy2 = min(box_a[3], box_b[3])
    inter_w = max(0, ix2 - ix1)
    inter_h = max(0, iy2 - iy1)
    inter = inter_w * inter_h
    if inter <= 0:
        return 0.0
    area_a = max(0, box_a[2] - box_a[0]) * max(0, box_a[3] - box_a[1])
    area_b = max(0, box_b[2] - box_b[0]) * max(0, box_b[3] - box_b[1])
    union = area_a + area_b - inter
    return inter / union if union > 0 else 0.0


class PoseTracker:
    """Tracks people and extracts COCO pose keypoints per frame."""

    def __init__(
        self,
        model_path: str | Path,
        confidence: float = 0.20,
        tracker_config: str = "bytetrack.yaml",
        imgsz: int = 960,
        detection_model_path: str | Path | None = None,
    ) -> None:
        self.model = YOLO(str(model_path))
        self.detector_model = (
            YOLO(str(detection_model_path))
            if detection_model_path is not None and Path(detection_model_path).exists()
            else None
        )
        self.confidence = confidence
        self.tracker_config = tracker_config
        self.imgsz = imgsz

    def _track_with_pose_only(self, frame: Any) -> list[TrackedPerson]:
        results = self.model.track(
            frame,
            persist=True,
            tracker=self.tracker_config,
            classes=[0],
            conf=self.confidence,
            imgsz=self.imgsz,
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

        return [
            TrackedPerson(
                person_id=person_id,
                bbox=(bboxes[idx][0], bboxes[idx][1], bboxes[idx][2], bboxes[idx][3]),
                keypoints=pose_data[idx][:, :2],
                scores=pose_data[idx][:, 2],
                confidence=round(float(confs[idx]), 4) if confs[idx] is not None else None,
            )
            for idx, person_id in enumerate(track_ids)
        ]

    def _extract_pose_candidates(
        self, frame: Any
    ) -> list[tuple[tuple[int, int, int, int], np.ndarray, np.ndarray]]:
        pose_results = self.model.predict(
            frame,
            classes=[0],
            conf=self.confidence,
            imgsz=self.imgsz,
            verbose=False,
        )
        if not pose_results:
            return []
        pose_res = pose_results[0]
        if pose_res.boxes is None or pose_res.keypoints is None:
            return []

        pose_boxes = pose_res.boxes.xyxy.int().cpu().tolist()
        pose_data = pose_res.keypoints.data.cpu().numpy()
        return [
            ((b[0], b[1], b[2], b[3]), pose_data[i][:, :2], pose_data[i][:, 2])
            for i, b in enumerate(pose_boxes)
        ]

    def track_frame(self, frame: Any) -> list[TrackedPerson]:
        if self.detector_model is None:
            return self._track_with_pose_only(frame)

        det_results = self.detector_model.track(
            frame,
            persist=True,
            tracker=self.tracker_config,
            classes=[0],
            conf=self.confidence,
            imgsz=self.imgsz,
            verbose=False,
        )
        if not det_results:
            return []

        det_res = det_results[0]
        if det_res.boxes is None or det_res.boxes.id is None:
            return []

        track_ids = det_res.boxes.id.int().cpu().tolist()
        bboxes = det_res.boxes.xyxy.int().cpu().tolist()
        confs = (
            det_res.boxes.conf.float().cpu().tolist()
            if det_res.boxes.conf is not None
            else [None] * len(track_ids)
        )
        pose_candidates = self._extract_pose_candidates(frame)

        tracked: list[TrackedPerson] = []
        for idx, person_id in enumerate(track_ids):
            bbox = (bboxes[idx][0], bboxes[idx][1], bboxes[idx][2], bboxes[idx][3])
            best_pose = max(
                pose_candidates,
                key=lambda cand: _compute_iou(bbox, cand[0]),
                default=None,
            )
            if best_pose is not None and _compute_iou(bbox, best_pose[0]) >= 0.3:
                keypoints, scores = best_pose[1], best_pose[2]
            else:
                keypoints = np.zeros((17, 2), dtype=float)
                scores = np.zeros(17, dtype=float)

            tracked.append(
                TrackedPerson(
                    person_id=person_id,
                    bbox=bbox,
                    keypoints=keypoints,
                    scores=scores,
                    confidence=round(float(confs[idx]), 4) if confs[idx] is not None else None,
                )
            )
        return tracked
