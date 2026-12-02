"""Background/CLI worker for running webcam monitoring."""

from __future__ import annotations

from src.config import EngineConfig
from src.pipeline.monitoring import ClassroomMonitoringPipeline


def run_webcam_worker(config: EngineConfig | None = None, max_frames: int | None = None) -> None:
    """Start the webcam monitoring pipeline."""
    pipeline = ClassroomMonitoringPipeline(config=config)
    pipeline.run(max_frames=max_frames)
