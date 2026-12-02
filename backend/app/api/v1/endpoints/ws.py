"""WebSocket endpoint for real-time structured monitoring data (no video frames)."""

from __future__ import annotations

import asyncio

from fastapi import APIRouter, WebSocket, WebSocketDisconnect

from app.services.monitoring_service import get_monitoring_service

router = APIRouter(prefix="/ws", tags=["websocket"])


@router.websocket("/monitoring")
async def monitoring_websocket(websocket: WebSocket) -> None:
    """Streams real-time monitoring status, statistics, and recent events as JSON."""
    await websocket.accept()
    service = get_monitoring_service()

    try:
        while True:
            payload = {
                "status": service.get_status(),
                "statistics": service.get_statistics(),
                "recent_events": service.get_events(limit=10),
            }
            await websocket.send_json(payload)
            try:
                await asyncio.wait_for(websocket.receive_text(), timeout=2.0)
            except asyncio.TimeoutError:
                continue
    except WebSocketDisconnect:
        return
