"""Activity classification from pose keypoints."""

from __future__ import annotations

from typing import Sequence

from src.pose.keypoints import (
    LEFT_ANKLE,
    LEFT_HIP,
    LEFT_KNEE,
    LEFT_LEG_KEYPOINTS,
    LEFT_SHOULDER,
    RIGHT_ANKLE,
    RIGHT_HIP,
    RIGHT_KNEE,
    RIGHT_LEG_KEYPOINTS,
    RIGHT_SHOULDER,
    calculate_angle,
)


def _visible_leg_angle(
    keypoints: Sequence[Sequence[float]],
    scores: Sequence[float],
    leg_indices: tuple[int, int, int],
    keypoint_confidence: float,
) -> float | None:
    """Return hip-knee-ankle angle if all three keypoints on one side are visible."""
    if any(float(scores[idx]) < keypoint_confidence for idx in leg_indices):
        return None
    hip, knee, ankle = leg_indices
    return calculate_angle(keypoints[hip], keypoints[knee], keypoints[ankle])


def _mean_visible_y(
    keypoints: Sequence[Sequence[float]],
    scores: Sequence[float],
    indices: tuple[int, ...],
    keypoint_confidence: float,
) -> float | None:
    """Return average y-coordinate for keypoints meeting confidence threshold."""
    ys = [float(keypoints[idx][1]) for idx in indices if float(scores[idx]) >= keypoint_confidence]
    return sum(ys) / len(ys) if ys else None


def _is_foreshortened_seated_pose(
    keypoints: Sequence[Sequence[float]],
    scores: Sequence[float],
    keypoint_confidence: float,
    bbox: tuple[int, int, int, int] | None,
) -> bool:
    """Detect front-view seated poses whose 2D leg angle appears ~180 deg."""
    shoulder_y = _mean_visible_y(
        keypoints, scores, (LEFT_SHOULDER, RIGHT_SHOULDER), keypoint_confidence
    )
    hip_y = _mean_visible_y(
        keypoints, scores, (LEFT_HIP, RIGHT_HIP), keypoint_confidence
    )
    knee_y = _mean_visible_y(
        keypoints, scores, (LEFT_KNEE, RIGHT_KNEE), keypoint_confidence
    )

    torso_h = (hip_y - shoulder_y) if (shoulder_y is not None and hip_y is not None) else None

    if bbox is not None:
        x1, y1, x2, y2 = bbox
        bbox_w = x2 - x1
        bbox_h = y2 - y1
        if bbox_w > 0 and bbox_h > 0:
            if bbox_h / bbox_w <= 1.55:
                return True
            if torso_h is not None and torso_h > 0 and (torso_h / bbox_h) >= 0.45:
                return True

    if torso_h is not None and torso_h > 0 and knee_y is not None and hip_y is not None:
        thigh_dy = knee_y - hip_y
        if thigh_dy < 0.35 * torso_h:
            return True

    return False


def _classify_from_torso_and_bbox(
    keypoints: Sequence[Sequence[float]],
    scores: Sequence[float],
    bbox: tuple[int, int, int, int],
    keypoint_confidence: float,
) -> str:
    """Fallback classifier for desk-occluded CCTV views using torso/bbox proportions."""
    x1, y1, x2, y2 = bbox
    bbox_w = x2 - x1
    bbox_h = y2 - y1
    if bbox_w <= 0 or bbox_h <= 0:
        return "unknown"

    shoulder_y = _mean_visible_y(
        keypoints, scores, (LEFT_SHOULDER, RIGHT_SHOULDER), keypoint_confidence
    )
    hip_y = _mean_visible_y(
        keypoints, scores, (LEFT_HIP, RIGHT_HIP), keypoint_confidence
    )
    aspect_ratio = bbox_h / bbox_w

    if shoulder_y is not None and hip_y is not None:
        torso_h = abs(hip_y - shoulder_y)
        torso_ratio = torso_h / bbox_h
        hip_position_ratio = (hip_y - y1) / bbox_h

        # Seated behind a desk: lower legs are occluded so torso fills most of the bbox.
        if torso_ratio >= 0.45 or hip_position_ratio >= 0.62:
            return "sitting"

        # Full-body upright silhouette visible with compact torso relative to bbox height.
        if torso_ratio <= 0.36 and aspect_ratio >= 1.9 and hip_position_ratio <= 0.56:
            return "standing"
        return "unknown"

    # When pose keypoints are unavailable (e.g. detector-only match for occluded/hijab students),
    # use bounding box aspect ratio to distinguish desk-occluded seated vs full-body standing.
    if aspect_ratio <= 1.75:
        return "sitting"
    if aspect_ratio >= 2.15:
        return "standing"

    return "unknown"


def classify_activity(
    keypoints: Sequence[Sequence[float]],
    scores: Sequence[float],
    keypoint_confidence: float = 0.35,
    standing_threshold: float = 150.0,
    sitting_threshold: float = 125.0,
    bbox: tuple[int, int, int, int] | None = None,
) -> str:
    """Estimate sitting / standing from knee angles with CCTV occlusion fallback.

    Uses either visible leg (left or right) when hip, knee, and ankle are above
    ``keypoint_confidence``. When lower-body keypoints are occluded (e.g. behind
    classroom desks) and ``bbox`` is provided, falls back to torso/bbox geometry.
    """
    angles = [
        angle
        for leg in (LEFT_LEG_KEYPOINTS, RIGHT_LEG_KEYPOINTS)
        if (angle := _visible_leg_angle(keypoints, scores, leg, keypoint_confidence)) is not None
    ]

    if angles:
        avg_angle = sum(angles) / len(angles)
        if avg_angle > standing_threshold:
            if _is_foreshortened_seated_pose(keypoints, scores, keypoint_confidence, bbox):
                return "sitting"
            return "standing"
        if avg_angle < sitting_threshold:
            return "sitting"
        return "unknown"

    if bbox is not None:
        return _classify_from_torso_and_bbox(keypoints, scores, bbox, keypoint_confidence)

    return "unknown"
