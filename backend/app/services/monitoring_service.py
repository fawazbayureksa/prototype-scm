"""Service layer for monitoring lifecycle and AI engine data."""

from __future__ import annotations

from functools import lru_cache
from typing import Any

from app.core.config import get_settings
from app.core.exceptions import IntegrationError
from app.integrations.ai_engine import AIEngineClient


class MonitoringService:
    def __init__(self, client: AIEngineClient) -> None:
        self.client = client

    def is_engine_available(self) -> bool:
        return self.client.is_available()

    def get_status(self) -> dict[str, Any]:
        return self.client.get_status()

    def start(
        self,
        camera_source: str = "0",
        headless: bool = True,
        confidence: float | None = None,
    ) -> dict[str, Any]:
        try:
            return self.client.start(
                camera_source=camera_source,
                headless=headless,
                confidence=confidence,
            )
        except FileNotFoundError as exc:
            raise IntegrationError(str(exc), status_code=503) from exc

    def stop(self) -> dict[str, Any]:
        return self.client.stop()

    def get_events(self, limit: int = 100) -> list[dict[str, Any]]:
        return self.client.read_events(limit=limit)

    def get_statistics(self) -> dict[str, Any]:
        return self.client.get_statistics()


@lru_cache
def get_monitoring_service() -> MonitoringService:
    return MonitoringService(AIEngineClient(get_settings()))
