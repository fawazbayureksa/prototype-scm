"use client";

import { Users } from "lucide-react";
import { StatCard } from "@/components/ui/stat-card";
import type { MonitoringStatisticsResponse } from "@/types/api";
import { calculatePostureDistribution, formatTimeShort } from "@/utils";

interface TelemetrySummaryBoxProps {
  stats?: MonitoringStatisticsResponse;
}

export function TelemetrySummaryBox({ stats }: TelemetrySummaryBoxProps) {
  const { sittingCount, standingCount, sittingPct, standingPct } =
    calculatePostureDistribution(stats);

  return (
    <div className="space-y-4 rounded-2xl border border-neutral-200/80 bg-neutral-100/75 p-4 dark:border-neutral-800 dark:bg-neutral-900/70">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-neutral-700 dark:text-neutral-300">
        <span>
          {stats?.total_events ?? 0} total detections · {stats?.unique_person_ids ?? 0} unique
          tracked IDs
        </span>
        <span className="text-neutral-500">
          Latest event: {formatTimeShort(stats?.latest_event_timestamp)}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard label="Total Events" value={stats?.total_events ?? 0} />
        <StatCard
          label="Sitting"
          value={sittingCount}
          valueClassName="text-emerald-600 dark:text-emerald-400"
        />
        <StatCard
          label="Standing"
          value={standingCount}
          valueClassName="text-amber-600 dark:text-amber-400"
        />
        <StatCard
          label="Unique IDs"
          value={stats?.unique_person_ids ?? 0}
          icon={<Users className="h-3.5 w-3.5 text-neutral-400" />}
        />
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-[11px] text-neutral-500">
          <span>Sitting ({sittingPct}%)</span>
          <span>Standing ({standingPct}%)</span>
        </div>
        <div className="flex h-2 w-full overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-800">
          <div
            className="bg-emerald-500 transition-all duration-300"
            style={{ width: `${sittingPct}%` }}
          />
          <div
            className="bg-amber-500 transition-all duration-300"
            style={{ width: `${standingPct}%` }}
          />
        </div>
      </div>
    </div>
  );
}
