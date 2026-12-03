"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { useMonitoringEvents } from "@/hook";
import { formatConfidence, formatTimeShort } from "@/utils";

export function ReportsDashboard() {
  const { data, isLoading } = useMonitoringEvents(100);
  const events = data?.events ?? [];

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0">
        <CardTitle>Activity Reports</CardTitle>
        <Badge>{events.length} events</Badge>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <p className="text-sm text-neutral-500">Loading recent activity events...</p>
        ) : events.length === 0 ? (
          <EmptyState
            title="No activity events recorded yet"
            description="Start monitoring to record 5-minute and 10-minute classroom activity summaries."
          />
        ) : (
          <div className="max-h-[460px] divide-y divide-neutral-200 overflow-y-auto dark:divide-neutral-800">
            {events
              .slice()
              .reverse()
              .map((ev, idx) => {
                const conf = formatConfidence(ev.confidence);
                return (
                  <div
                    key={`${ev.timestamp}-${ev.person_id}-${idx}`}
                    className="flex items-center justify-between py-2.5 text-xs"
                  >
                    <div>
                      <span className="font-medium">Person #{ev.person_id}</span>
                      <span className="ml-2 text-neutral-500">
                        {formatTimeShort(ev.timestamp)}
                        {ev.camera_id ? ` · ${ev.camera_id}` : ""}
                        {conf ? ` · ${conf}` : ""}
                      </span>
                    </div>
                    <Badge className="capitalize">{ev.activity}</Badge>
                  </div>
                );
              })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
