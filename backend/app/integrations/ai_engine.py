"""Integration adapter for the local ai-engine package and CSV event store."""

from __future__ import annotations

import csv
import logging
import subprocess
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from app.core.config import Settings

logger = logging.getLogger(__name__)


class AIEngineClient:
    """Manages the ai-engine worker process and reads real CSV activity events."""

    def __init__(self, settings: Settings) -> None:
        self.settings = settings
        self._process: subprocess.Popen[str] | None = None
        self._camera_source: str | None = None
        self._started_at: str | None = None
        self._last_error: str | None = None

    def is_available(self) -> bool:
        entrypoint = self.settings.ai_engine_dir / "src" / "main.py"
        return entrypoint.exists()

    def _resolve_python_executable(self) -> str:
        if self.settings.ai_engine_python:
            return self.settings.ai_engine_python
        ai_venv_win = self.settings.ai_engine_dir / ".venv" / "Scripts" / "python.exe"
        if ai_venv_win.exists():
            return str(ai_venv_win)
        root_venv_win = self.settings.ai_engine_dir.parent / "venv" / "Scripts" / "python.exe"
        if root_venv_win.exists():
            return str(root_venv_win)
        return sys.executable

    def get_status(self) -> dict[str, Any]:
        if self._process is not None:
            return_code = self._process.poll()
            if return_code is None:
                return {
                    "status": "running",
                    "pid": self._process.pid,
                    "camera_source": self._camera_source,
                    "started_at": self._started_at,
                    "last_error": None,
                }
            stderr_output = ""
            if self._process.stderr:
                stderr_output = self._process.stderr.read().strip()
            self._process = None
            if return_code != 0:
                self._last_error = stderr_output or f"Process exited with code {return_code}"
                return {
                    "status": "error",
                    "pid": None,
                    "camera_source": self._camera_source,
                    "started_at": self._started_at,
                    "last_error": self._last_error,
                }

        return {
            "status": "error" if self._last_error else "idle",
            "pid": None,
            "camera_source": self._camera_source,
            "started_at": self._started_at,
            "last_error": self._last_error,
        }

    def start(
        self,
        camera_source: str = "0",
        headless: bool = True,
        confidence: float | None = None,
    ) -> dict[str, Any]:
        current = self.get_status()
        if current["status"] == "running":
            return {
                "status": "running",
                "message": "Monitoring is already running.",
                "pid": current["pid"],
            }

        if not self.is_available():
            raise FileNotFoundError(
                f"AI engine entrypoint not found at {self.settings.ai_engine_dir / 'src' / 'main.py'}"
            )

        python_exe = self._resolve_python_executable()
        cmd = [python_exe, "-m", "src.main", "--camera", camera_source]
        if headless:
            cmd.append("--headless")
        if confidence is not None:
            cmd.extend(["--conf", str(confidence)])

        logger.info("Starting AI engine worker: %s", " ".join(cmd))
        self._last_error = None
        self._camera_source = camera_source
        self._started_at = datetime.now(timezone.utc).isoformat()
        self._process = subprocess.Popen(
            cmd,
            cwd=str(self.settings.ai_engine_dir),
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            text=True,
        )
        return {
            "status": "running",
            "message": "AI engine monitoring started.",
            "pid": self._process.pid,
        }

    def stop(self) -> dict[str, Any]:
        if self._process is None or self._process.poll() is not None:
            self._process = None
            return {
                "status": "idle",
                "message": "Monitoring is not currently running.",
                "pid": None,
            }

        pid = self._process.pid
        self._process.terminate()
        try:
            self._process.wait(timeout=5)
        except subprocess.TimeoutExpired:
            self._process.kill()
            self._process.wait(timeout=5)

        self._process = None
        return {
            "status": "stopped",
            "message": "AI engine monitoring stopped.",
            "pid": pid,
        }

    def read_events(self, limit: int = 100) -> list[dict[str, Any]]:
        event_file: Path = self.settings.ai_engine_event_file
        jsonl_file = event_file.with_suffix(".jsonl")
        if jsonl_file.exists():
            import json

            events: list[dict[str, Any]] = []
            with jsonl_file.open("r", encoding="utf-8") as jf:
                for line in jf:
                    line = line.strip()
                    if line:
                        events.append(json.loads(line))
            if limit > 0:
                return events[-limit:]
            return events

        if not event_file.exists():
            return []

        events = []
        with event_file.open("r", newline="", encoding="utf-8") as f:
            reader = csv.DictReader(f)
            for row in reader:
                if not row.get("timestamp"):
                    continue
                events.append(
                    {
                        "camera_id": "CAM-001",
                        "session_id": "SESSION-001",
                        "timestamp": row["timestamp"].replace(" ", "T"),
                        "event_type": row["event"],
                        "person_id": int(row["person_id"]),
                        "activity": row["activity"],
                        "confidence": None,
                    }
                )
        if limit > 0:
            return events[-limit:]
        return events

    def get_statistics(self) -> dict[str, Any]:
        events = self.read_events(limit=0)
        counts = {"sitting": 0, "standing": 0, "unknown": 0}
        person_ids: set[int] = set()

        for item in events:
            activity = item["activity"]
            if activity in counts:
                counts[activity] += 1
            else:
                counts["unknown"] += 1
            person_ids.add(item["person_id"])

        return {
            "source_file": str(self.settings.ai_engine_event_file),
            "total_events": len(events),
            "unique_person_ids": len(person_ids),
            "activity_counts": counts,
            "latest_event_timestamp": events[-1]["timestamp"] if events else None,
            "is_placeholder": False,
            "note": "Computed directly from ai-engine CSV event log (live FPS/frame stream metrics not yet connected).",
        }
