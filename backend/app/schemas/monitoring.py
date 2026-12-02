"""Pydantic schemas for monitoring control, events, and statistics."""

from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, Field


class MonitoringStartRequest(BaseModel):
    camera_source: str = Field(default="0", description="Camera index or stream URL")
    headless: bool = Field(default=True, description="Run AI engine without OpenCV GUI")
    confidence: float | None = Field(default=None, ge=0.05, le=1.0)


class MonitoringStatusResponse(BaseModel):
    status: Literal["idle", "running", "error"]
    pid: int | None = None
    camera_source: str | None = None
    started_at: str | None = None
    last_error: str | None = None


class MonitoringActionResponse(BaseModel):
    status: Literal["idle", "running", "stopped", "error"]
    message: str
    pid: int | None = None


class MonitoringEvent(BaseModel):
    """Canonical activity event matching shared/contracts/events/classroom_event.schema.json."""

    camera_id: str
    session_id: str
    timestamp: str
    event_type: str
    person_id: int
    activity: Literal["sitting", "standing", "unknown"]
    confidence: float | None = Field(default=None, ge=0.0, le=1.0)


class MonitoringEventsResponse(BaseModel):
    total: int
    events: list[MonitoringEvent]


class ActivityCounts(BaseModel):
    sitting: int = 0
    standing: int = 0
    unknown: int = 0


class MonitoringStatisticsResponse(BaseModel):
    source_file: str
    total_events: int
    unique_person_ids: int
    activity_counts: ActivityCounts
    latest_event_timestamp: str | None = None
    is_placeholder: bool = False
    note: str | None = None
