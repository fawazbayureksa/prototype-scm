"""Monitoring control, statistics, and event log endpoints."""

from __future__ import annotations

from fastapi import APIRouter, Depends, Query

from app.schemas.monitoring import (
    MonitoringActionResponse,
    MonitoringEventsResponse,
    MonitoringStartRequest,
    MonitoringStatisticsResponse,
    MonitoringStatusResponse,
)
from app.services.monitoring_service import MonitoringService, get_monitoring_service

router = APIRouter(prefix="/monitoring", tags=["monitoring"])


@router.get("/status", response_model=MonitoringStatusResponse, summary="Get AI engine status")
def get_monitoring_status(
    service: MonitoringService = Depends(get_monitoring_service),
) -> MonitoringStatusResponse:
    return MonitoringStatusResponse(**service.get_status())


@router.post("/start", response_model=MonitoringActionResponse, summary="Start AI monitoring")
def start_monitoring(
    payload: MonitoringStartRequest = MonitoringStartRequest(),
    service: MonitoringService = Depends(get_monitoring_service),
) -> MonitoringActionResponse:
    result = service.start(
        camera_source=payload.camera_source,
        headless=payload.headless,
        confidence=payload.confidence,
    )
    return MonitoringActionResponse(**result)


@router.post("/stop", response_model=MonitoringActionResponse, summary="Stop AI monitoring")
def stop_monitoring(
    service: MonitoringService = Depends(get_monitoring_service),
) -> MonitoringActionResponse:
    result = service.stop()
    return MonitoringActionResponse(**result)


@router.get(
    "/statistics",
    response_model=MonitoringStatisticsResponse,
    summary="Get classroom activity statistics from AI engine events",
)
def get_monitoring_statistics(
    service: MonitoringService = Depends(get_monitoring_service),
) -> MonitoringStatisticsResponse:
    return MonitoringStatisticsResponse(**service.get_statistics())


@router.get(
    "/events",
    response_model=MonitoringEventsResponse,
    summary="Get classroom activity events from AI engine CSV log",
)
def get_monitoring_events(
    limit: int = Query(default=100, ge=1, le=1000),
    service: MonitoringService = Depends(get_monitoring_service),
) -> MonitoringEventsResponse:
    events = service.get_events(limit=limit)
    return MonitoringEventsResponse(total=len(events), events=events)
