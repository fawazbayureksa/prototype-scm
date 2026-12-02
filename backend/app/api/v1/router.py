"""API v1 router aggregation."""

from __future__ import annotations

from fastapi import APIRouter

from app.api.v1.endpoints import cameras, health, monitoring, streaming, ws

api_router = APIRouter()
api_router.include_router(health.router)
api_router.include_router(monitoring.router)
api_router.include_router(cameras.router)
api_router.include_router(streaming.router)
api_router.include_router(ws.router)
