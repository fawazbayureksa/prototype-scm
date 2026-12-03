"use client";

import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { StatusDot } from "@/components/ui/status-dot";
import { ACTIVITY_FILTERS, type ActivityFilter } from "@/constants/monitoring";
import { cn } from "@/lib/utils";
import type { MonitoringEvent } from "@/types/api";
import { filterAndSortEvents, formatConfidence, formatTimeShort } from "@/utils";

interface ActivityFeedPanelProps {
  events: MonitoringEvent[];
  wsConnected: boolean;
  activityFilter: ActivityFilter;
  onChangeFilter: (filter: ActivityFilter) => void;
}

export function ActivityFeedPanel({
  events,
  wsConnected,
  activityFilter,
  onChangeFilter,
}: ActivityFeedPanelProps) {
  const filteredEvents = filterAndSortEvents(events, activityFilter);

  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-950">
      <div className="flex items-center justify-between border-b border-neutral-200 px-4 py-3 dark:border-neutral-800">
        <div className="flex items-center gap-2">
          <StatusDot active={wsConnected} />
          <h2 className="text-sm font-semibold">Live Activity Feed</h2>
        </div>
        <Badge>{filteredEvents.length}</Badge>
      </div>

      <div className="flex items-center gap-1.5 border-b border-neutral-100 px-4 py-2 dark:border-neutral-900">
        {ACTIVITY_FILTERS.map((filter) => (
          <button
            key={filter}
            type="button"
            onClick={() => onChangeFilter(filter)}
            className={cn(
              "rounded-lg px-2.5 py-1 text-xs font-medium capitalize transition-colors",
              activityFilter === filter
                ? "bg-neutral-900 text-neutral-50 dark:bg-neutral-100 dark:text-neutral-900"
                : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200 dark:bg-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800",
            )}
          >
            {filter}
          </button>
        ))}
      </div>

      <div className="h-[340px] overflow-y-auto px-3 py-2 lg:h-[380px]">
        {filteredEvents.length === 0 ? (
          <EmptyState
            title="No activity events recorded yet."
            description="Events stream automatically once monitoring starts."
            className="h-full"
          />
        ) : (
          <div className="space-y-1">
            {filteredEvents.map((ev, idx) => {
              const conf = formatConfidence(ev.confidence);
              return (
                <div
                  key={`${ev.timestamp}-${ev.person_id}-${idx}`}
                  className="flex items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-xs transition-colors hover:bg-neutral-50 dark:hover:bg-neutral-900"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-neutral-100 font-mono text-[11px] font-semibold text-neutral-700 dark:bg-neutral-800 dark:text-neutral-200">
                      #{ev.person_id}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-medium">Person #{ev.person_id}</p>
                      <p className="truncate text-[11px] text-neutral-500">
                        {formatTimeShort(ev.timestamp)}
                        {ev.camera_id ? ` · ${ev.camera_id}` : ""}
                        {conf ? ` · ${conf}` : ""}
                      </p>
                    </div>
                  </div>
                  <Badge
                    className={cn(
                      "shrink-0 capitalize",
                      ev.activity === "sitting" &&
                        "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
                      ev.activity === "standing" &&
                        "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-400",
                    )}
                  >
                    {ev.activity}
                  </Badge>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
