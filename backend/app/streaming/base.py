"""Base abstractions for video streaming transports (MJPEG / future WebRTC)."""

from __future__ import annotations

from abc import ABC, abstractmethod
from collections.abc import AsyncIterator


class VideoStreamProvider(ABC):
    """Abstract video stream provider decoupled from monitoring event channels."""

    @abstractmethod
    async def iter_frames(self, camera_id: str) -> AsyncIterator[bytes]:
        """Yield encoded video frames for the given camera."""
        raise NotImplementedError
