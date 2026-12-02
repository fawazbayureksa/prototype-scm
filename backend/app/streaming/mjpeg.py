"""MJPEG video streaming provider reading annotated frames from ai-engine."""

from __future__ import annotations

import asyncio
from collections.abc import AsyncIterator
from pathlib import Path

from app.streaming.base import VideoStreamProvider


class MjpegFrameProvider(VideoStreamProvider):
    """Streams multipart/x-mixed-replace JPEG frames from the AI engine snapshot file."""

    def __init__(self, frame_path: Path, poll_interval: float = 0.1) -> None:
        self.frame_path = frame_path
        self.poll_interval = poll_interval

    def has_frame(self) -> bool:
        return self.frame_path.exists() and self.frame_path.stat().st_size > 0

    async def iter_frames(self, camera_id: str) -> AsyncIterator[bytes]:
        while True:
            if self.has_frame():
                try:
                    data = self.frame_path.read_bytes()
                except OSError:
                    data = b""
                if data:
                    yield (
                        b"--frame\r\n"
                        b"Content-Type: image/jpeg\r\n\r\n" + data + b"\r\n"
                    )
            await asyncio.sleep(self.poll_interval)
