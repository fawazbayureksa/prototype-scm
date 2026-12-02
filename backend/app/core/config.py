"""Environment-based application configuration."""

from __future__ import annotations

from functools import lru_cache
from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict

BACKEND_ROOT = Path(__file__).resolve().parent.parent.parent
MONOREPO_ROOT = BACKEND_ROOT.parent


class Settings(BaseSettings):
    """Application settings loaded from environment variables or .env."""

    model_config = SettingsConfigDict(
        env_file=str(BACKEND_ROOT / ".env"),
        env_file_encoding="utf-8",
        extra="ignore",
    )

    app_name: str = "AI Classroom Monitoring API"
    app_version: str = "0.1.0"
    environment: str = "development"
    debug: bool = True
    api_v1_prefix: str = "/api/v1"

    database_url: str = f"sqlite:///{(BACKEND_ROOT / 'classroom_monitoring.db').as_posix()}"
    cors_origins: list[str] = ["http://localhost:3000"]

    ai_engine_dir: Path = MONOREPO_ROOT / "ai-engine"
    ai_engine_python: str = ""
    ai_engine_event_file: Path = MONOREPO_ROOT / "ai-engine" / "data" / "classroom_events.csv"


@lru_cache
def get_settings() -> Settings:
    return Settings()
