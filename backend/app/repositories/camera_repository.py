"""Repository for Camera database persistence."""

from __future__ import annotations

import uuid

from sqlalchemy.orm import Session

from app.models.camera import Camera
from app.schemas.camera import CameraCreate


class CameraRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    def list_cameras(self) -> list[Camera]:
        return list(self.db.query(Camera).order_by(Camera.created_at.asc()).all())

    def get_camera(self, camera_id: str) -> Camera | None:
        return self.db.query(Camera).filter(Camera.id == camera_id).first()

    def set_active_camera(self, camera_id: str | None) -> None:
        for cam in self.list_cameras():
            cam.status = "active" if cam.id == camera_id else "inactive"
        self.db.commit()

    def create_camera(self, payload: CameraCreate) -> Camera:
        camera = Camera(
            id=str(uuid.uuid4()),
            name=payload.name,
            source=payload.source,
            location=payload.location,
            status="inactive",
        )
        self.db.add(camera)
        self.db.commit()
        self.db.refresh(camera)
        return camera
