"""COCO pose keypoint constants and geometric helpers."""

from __future__ import annotations

import math
from typing import Sequence

LEFT_SHOULDER = 5
RIGHT_SHOULDER = 6
LEFT_HIP = 11
RIGHT_HIP = 12
LEFT_KNEE = 13
RIGHT_KNEE = 14
LEFT_ANKLE = 15
RIGHT_ANKLE = 16

LEFT_LEG_KEYPOINTS = (LEFT_HIP, LEFT_KNEE, LEFT_ANKLE)
RIGHT_LEG_KEYPOINTS = (RIGHT_HIP, RIGHT_KNEE, RIGHT_ANKLE)

REQUIRED_LOWER_BODY_KEYPOINTS = (
    LEFT_HIP,
    RIGHT_HIP,
    LEFT_KNEE,
    RIGHT_KNEE,
    LEFT_ANKLE,
    RIGHT_ANKLE,
)


def calculate_angle(
    a: Sequence[float],
    b: Sequence[float],
    c: Sequence[float],
) -> float | None:
    """Calculate angle ABC (in degrees) at vertex B."""
    ba = (float(a[0]) - float(b[0]), float(a[1]) - float(b[1]))
    bc = (float(c[0]) - float(b[0]), float(c[1]) - float(b[1]))

    dot = ba[0] * bc[0] + ba[1] * bc[1]
    norm_ba = math.hypot(*ba)
    norm_bc = math.hypot(*bc)

    if norm_ba == 0 or norm_bc == 0:
        return None

    cosine = max(-1.0, min(1.0, dot / (norm_ba * norm_bc)))
    return math.degrees(math.acos(cosine))
