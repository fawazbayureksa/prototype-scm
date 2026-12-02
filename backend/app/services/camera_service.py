"""Service layer for camera management."""

from __future__ import annotations

from sqlalchemy.orm import Session

from app.models.camera import Camera
from app.repositories.camera_repository import CameraRepository
from app.schemas.camera import CameraCreate


class CameraService:
    def __init__(self, db: Session) -> None:
        self.repo = CameraRepository(db)

    def list_cameras(self) -> list[Camera]:
        return self.repo.list_cameras()

    def create_camera(self, payload: CameraCreate) -> Camera:
        return self.repo.create_camera(payload)
