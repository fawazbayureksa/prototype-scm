"""Periodic classroom activity summary tracker supporting 5m and 10m windows."""

from __future__ import annotations

from collections import Counter, deque
from datetime import datetime
from typing import Any


class ActivitySummaryTracker:
    """Tracks sliding-window person counts and activity durations for multiple intervals."""

    def __init__(
        self,
        summary_interval: int = 300,
        summary_intervals: tuple[int, ...] = (300, 600),
    ) -> None:
        self.summary_interval = summary_interval
        self.summary_intervals = tuple(sorted(set(summary_intervals or (summary_interval,))))
        self.max_interval = max(self.summary_intervals)
        self.activity_events: deque[dict[str, Any]] = deque()
        self.activity_seconds: dict[int, Counter[str]] = {
            interval: Counter() for interval in self.summary_intervals
        }
        self.last_summary_at: dict[int, float] = {}

    def record_snapshot(self, timestamp: float, detected_people: int) -> None:
        self.activity_events.append({"time": timestamp, "count": detected_people})
        cutoff = timestamp - self.max_interval
        while self.activity_events and self.activity_events[0]["time"] < cutoff:
            self.activity_events.popleft()

    def add_activity_duration(self, activity: str, delta_seconds: float) -> None:
        if activity == "unknown":
            return
        for interval in self.summary_intervals:
            self.activity_seconds[interval][activity] += delta_seconds

    def generate_summary(
        self,
        now: float,
        interval_seconds: int | None = None,
        print_output: bool = True,
    ) -> dict[str, Any]:
        interval = interval_seconds or self.summary_interval
        if interval not in self.activity_seconds:
            self.activity_seconds[interval] = Counter()

        window_start = now - interval
        recent_events = [
            event for event in self.activity_events if event["time"] >= window_start
        ]
        people_counts = [event["count"] for event in recent_events]
        avg_people = sum(people_counts) / len(people_counts) if people_counts else 0.0
        distribution = dict(self.activity_seconds[interval])

        if print_output:
            minutes = interval // 60
            print("\n" + "=" * 45)
            print(f"CLASSROOM ACTIVITY SUMMARY ({minutes}m)")
            print(datetime.now().strftime("%H:%M:%S"))
            print("=" * 45)
            print(f"Average detected people: {avg_people:.1f}")
            print(f"Total activity events: {len(recent_events)}")
            print("\nActivity distribution:")
            for activity, seconds in distribution.items():
                print(f"{activity}: {seconds:.1f} seconds")
            print("=" * 45 + "\n")

        self.activity_seconds[interval].clear()
        self.last_summary_at[interval] = now
        return {
            "interval_seconds": interval,
            "average_people": avg_people,
            "total_snapshots": len(recent_events),
            "activity_distribution_seconds": distribution,
        }

    def check_due_summaries(self, now: float, start_time: float, print_output: bool = True) -> list[dict[str, Any]]:
        summaries: list[dict[str, Any]] = []
        for interval in self.summary_intervals:
            last_run = self.last_summary_at.get(interval, start_time)
            if now - last_run >= interval:
                summaries.append(
                    self.generate_summary(
                        now,
                        interval_seconds=interval,
                        print_output=print_output,
                    )
                )
        return summaries
