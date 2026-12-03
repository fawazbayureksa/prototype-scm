"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatCard } from "@/components/ui/stat-card";
import { useMonitoringStatistics } from "@/hook";
import { calculatePostureDistribution, formatTimeShort } from "@/utils";

export function AnalyticsDashboard() {
  const { data: stats } = useMonitoringStatistics();
  const { sittingCount, standingCount, unknownCount, sittingPct, standingPct } =
    calculatePostureDistribution(stats);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Detections" value={stats?.total_events ?? 0} />
        <StatCard
          label="Sitting"
          value={`${sittingCount} (${sittingPct}%)`}
          valueClassName="text-emerald-600 dark:text-emerald-400"
        />
        <StatCard
          label="Standing"
          value={`${standingCount} (${standingPct}%)`}
          valueClassName="text-amber-600 dark:text-amber-400"
        />
        <StatCard label="Unknown" value={unknownCount} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Classroom Activity Analytics</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-neutral-500">
          <p>
            Backed by <code>/api/v1/monitoring/statistics</code> · Unique tracked IDs:{" "}
            <strong className="text-neutral-900 dark:text-neutral-100">
              {stats?.unique_person_ids ?? 0}
            </strong>
          </p>
          <p className="text-xs">
            Latest recorded event: {formatTimeShort(stats?.latest_event_timestamp)}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
