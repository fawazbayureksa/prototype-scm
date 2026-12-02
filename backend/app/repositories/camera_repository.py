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
