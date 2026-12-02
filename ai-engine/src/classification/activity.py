"""Activity classification from pose keypoints."""

from __future__ import annotations

from typing import Sequence

from src.pose.keypoints import (
    LEFT_ANKLE,
    LEFT_HIP,
    LEFT_KNEE,
    REQUIRED_LOWER_BODY_KEYPOINTS,
    RIGHT_ANKLE,
    RIGHT_HIP,
    RIGHT_KNEE,
    calculate_angle,
)


def classify_activity(
    keypoints: Sequence[Sequence[float]],
    scores: Sequence[float],
    keypoint_confidence: float = 0.35,
    standing_threshold: float = 150.0,
    sitting_threshold: float = 125.0,
) -> str:
    """Estimate sitting / standing from knee angles.

    Requires visible hips, knees, and ankles above ``keypoint_confidence``.
    """
    if any(float(scores[i]) < keypoint_confidence for i in REQUIRED_LOWER_BODY_KEYPOINTS):
        return "unknown"

    left_angle = calculate_angle(
        keypoints[LEFT_HIP],
        keypoints[LEFT_KNEE],
        keypoints[LEFT_ANKLE],
    )
    right_angle = calculate_angle(
        keypoints[RIGHT_HIP],
        keypoints[RIGHT_KNEE],
        keypoints[RIGHT_ANKLE],
    )

    angles = [angle for angle in (left_angle, right_angle) if angle is not None]
    if not angles:
        return "unknown"

    avg_angle = sum(angles) / len(angles)

    if avg_angle > standing_threshold:
        return "standing"
    if avg_angle < sitting_threshold:
        return "sitting"
    return "unknown"
