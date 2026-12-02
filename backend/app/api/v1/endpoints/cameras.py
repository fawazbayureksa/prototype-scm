"""Camera registry endpoints (PostgreSQL-ready via SQLAlchemy)."""

from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.schemas.camera import CameraCreate, CameraListResponse, CameraResponse
from app.services.camera_service import CameraService
from app.services.monitoring_service import MonitoringService, get_monitoring_service

router = APIRouter(prefix="/cameras", tags=["cameras"])


@router.get("", response_model=CameraListResponse, summary="List registered cameras")
def list_cameras(db: Session = Depends(get_db)) -> CameraListResponse:
    service = CameraService(db)
    cameras = service.list_cameras()
    return CameraListResponse(
        cameras=[CameraResponse.model_validate(cam) for cam in cameras],
        is_placeholder=False,
        note="Camera live stream probing and RTSP health checks are not yet implemented.",
    )


@router.post(
    "",
    response_model=CameraResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Register a new camera source",
)
def create_camera(
    payload: CameraCreate,
    db: Session = Depends(get_db),
) -> CameraResponse:
    service = CameraService(db)
    camera = service.create_camera(payload)
    return CameraResponse.model_validate(camera)


@router.post(
    "/{camera_id}/activate",
    response_model=CameraResponse,
    summary="Activate a camera and start AI monitoring on its source",
)
def activate_camera(
    camera_id: str,
    db: Session = Depends(get_db),
    monitoring_service: MonitoringService = Depends(get_monitoring_service),
) -> CameraResponse:
    service = CameraService(db)
    camera = service.get_camera(camera_id)
    if camera is None:
        raise HTTPException(status_code=404, detail="Camera not found")

    monitoring_service.stop()
    monitoring_service.start(camera_source=camera.source, headless=True)
    service.set_active_camera(camera.id)
    updated = service.get_camera(camera.id)
    return CameraResponse.model_validate(updated)


@router.post(
    "/{camera_id}/deactivate",
    response_model=CameraResponse,
    summary="Deactivate a camera and stop AI monitoring",
)
def deactivate_camera(
    camera_id: str,
    db: Session = Depends(get_db),
    monitoring_service: MonitoringService = Depends(get_monitoring_service),
) -> CameraResponse:
    service = CameraService(db)
    camera = service.get_camera(camera_id)
    if camera is None:
        raise HTTPException(status_code=404, detail="Camera not found")

    monitoring_service.stop()
    service.set_active_camera(None)
    updated = service.get_camera(camera.id)
    return CameraResponse.model_validate(updated)
