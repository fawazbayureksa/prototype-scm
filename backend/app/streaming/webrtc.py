"""WebRTC video streaming abstraction placeholder for future integration."""

from __future__ import annotations

from collections.abc import AsyncIterator

from app.streaming.base import VideoStreamProvider


class WebRtcStreamPlaceholder(VideoStreamProvider):
    """Placeholder for future WebRTC signaling and media track relay."""

    async def iter_frames(self, camera_id: str) -> AsyncIterator[bytes]:
        raise NotImplementedError(
            "WebRTC video streaming is not yet implemented; use MJPEG for local prototype."
        )
        yield b""  # pragma: no cover
