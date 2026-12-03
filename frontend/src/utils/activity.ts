import type { ActivityFilter } from "@/constants/monitoring";
import type { MonitoringEvent, MonitoringStatisticsResponse } from "@/types/api";

export interface PostureDistribution {
  sittingCount: number;
  standingCount: number;
  unknownCount: number;
  sittingPct: number;
  standingPct: number;
}

export function calculatePostureDistribution(
  stats: MonitoringStatisticsResponse | undefined,
): PostureDistribution {
  const sittingCount = stats?.activity_counts.sitting ?? 0;
  const standingCount = stats?.activity_counts.standing ?? 0;
  const unknownCount = stats?.activity_counts.unknown ?? 0;
  const knownTotal = sittingCount + standingCount;
  const sittingPct = knownTotal > 0 ? Math.round((sittingCount / knownTotal) * 100) : 0;
  const standingPct = knownTotal > 0 ? 100 - sittingPct : 0;

  return {
    sittingCount,
    standingCount,
    unknownCount,
    sittingPct,
    standingPct,
  };
}

export function filterAndSortEvents(
  events: MonitoringEvent[],
  filter: ActivityFilter,
): MonitoringEvent[] {
  return events
    .slice()
    .reverse()
    .filter((ev) => (filter === "all" ? true : ev.activity === filter));
}
