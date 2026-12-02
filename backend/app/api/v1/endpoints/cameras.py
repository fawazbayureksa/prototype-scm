"""Camera registry endpoints (PostgreSQL-ready via SQLAlchemy)."""

from __future__ import annotations

from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.schemas.camera import CameraCreate, CameraListResponse, CameraResponse
from app.services.camera_service import CameraService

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
