"""Health check endpoint."""

from __future__ import annotations

from fastapi import APIRouter, Depends

from app.core.config import Settings, get_settings
from app.core.database import check_database_health
from app.schemas.health import HealthResponse
from app.services.monitoring_service import MonitoringService, get_monitoring_service

router = APIRouter(tags=["health"])


@router.get("/health", response_model=HealthResponse, summary="Service health check")
def health_check(
    settings: Settings = Depends(get_settings),
    monitoring_service: MonitoringService = Depends(get_monitoring_service),
) -> HealthResponse:
    db_ok = check_database_health()
    return HealthResponse(
        status="ok" if db_ok else "degraded",
        service=settings.app_name,
        version=settings.app_version,
        environment=settings.environment,
        database="connected" if db_ok else "disconnected",
        ai_engine_available=monitoring_service.is_engine_available(),
    )
