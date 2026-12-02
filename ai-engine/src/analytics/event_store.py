"""CSV and structured JSONL event storage for classroom activity transitions."""

from __future__ import annotations

import csv
import json
from datetime import datetime
from pathlib import Path
from typing import Any

CSV_HEADERS = ["timestamp", "person_id", "activity", "event"]


class CsvEventStore:
    """Persists classroom activity events in CSV (preserving prototype headers) and JSONL."""

    def __init__(
        self,
        event_file: str | Path,
        camera_id: str = "CAM-001",
        session_id: str = "SESSION-001",
    ) -> None:
        self.event_file = Path(event_file)
        self.jsonl_file = self.event_file.with_suffix(".jsonl")
        self.camera_id = camera_id
        self.session_id = session_id
        self.ensure_initialized()

    def ensure_initialized(self) -> None:
        self.event_file.parent.mkdir(parents=True, exist_ok=True)
        if not self.event_file.exists():
            with self.event_file.open("w", newline="", encoding="utf-8") as f:
                writer = csv.writer(f)
                writer.writerow(CSV_HEADERS)

    def save_event(
        self,
        person_id: int,
        activity: str,
        event: str = "activity_changed",
        timestamp: str | None = None,
        confidence: float | None = None,
    ) -> dict[str, Any]:
        iso_ts = timestamp or datetime.now().isoformat(timespec="seconds")
        csv_ts = iso_ts.replace("T", " ")

        with self.event_file.open("a", newline="", encoding="utf-8") as f:
            writer = csv.writer(f)
            writer.writerow([csv_ts, person_id, activity, event])

        payload: dict[str, Any] = {
            "camera_id": self.camera_id,
            "session_id": self.session_id,
            "timestamp": iso_ts,
            "event_type": event,
            "person_id": person_id,
            "activity": activity,
            "confidence": confidence,
        }
        with self.jsonl_file.open("a", encoding="utf-8") as jf:
            jf.write(json.dumps(payload) + "\n")

        return payload

    def read_events(self, limit: int | None = None) -> list[dict[str, Any]]:
        if self.jsonl_file.exists():
            rows: list[dict[str, Any]] = []
            with self.jsonl_file.open("r", encoding="utf-8") as jf:
                for line in jf:
                    line = line.strip()
                    if line:
                        rows.append(json.loads(line))
            if limit is not None and limit > 0:
                return rows[-limit:]
            return rows

        if not self.event_file.exists():
            return []

        with self.event_file.open("r", newline="", encoding="utf-8") as f:
            reader = csv.DictReader(f)
            rows = [
                {
                    "camera_id": self.camera_id,
                    "session_id": self.session_id,
                    "timestamp": row["timestamp"].replace(" ", "T"),
                    "event_type": row["event"],
                    "person_id": int(row["person_id"]),
                    "activity": row["activity"],
                    "confidence": None,
                }
                for row in reader
                if row.get("timestamp")
            ]
        if limit is not None and limit > 0:
            return rows[-limit:]
        return rows
