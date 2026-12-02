"""Dedicated MJPEG video streaming endpoint (separate from WebSocket events)."""

from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse

from app.core.config import Settings, get_settings
from app.streaming.mjpeg import MjpegFrameProvider

router = APIRouter(prefix="/streams", tags=["streaming"])


@router.get(
    "/{camera_id}/mjpeg",
    summary="Stream MJPEG video frames from AI engine",
)
async def stream_mjpeg(
    camera_id: str,
    settings: Settings = Depends(get_settings),
) -> StreamingResponse:
    frame_path = settings.ai_engine_dir / "data" / "latest_frame.jpg"
    provider = MjpegFrameProvider(frame_path=frame_path)
    if not provider.has_frame():
        raise HTTPException(
            status_code=503,
            detail="No live video frame available yet. Start the AI engine monitoring pipeline first.",
        )

    return StreamingResponse(
        provider.iter_frames(camera_id),
        media_type="multipart/x-mixed-replace; boundary=frame",
    )
