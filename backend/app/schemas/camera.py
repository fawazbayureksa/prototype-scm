"""Pydantic schemas for camera management."""

from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class CameraCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=120)
    source: str = Field(..., min_length=1, max_length=255, description="Device index or RTSP URL")
    location: str | None = Field(default=None, max_length=120)


class CameraResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    name: str
    source: str
    location: str | None = None
    status: Literal["active", "inactive", "error"]


class CameraListResponse(BaseModel):
    cameras: list[CameraResponse]
    is_placeholder: bool = False
    note: str | None = None
