"use client";

import Link from "next/link";
import { Activity, BarChart3, Camera, FileText, LayoutDashboard } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatCard } from "@/components/ui/stat-card";
import { useHealthQuery, useMonitoringStatistics, useMonitoringStatus } from "@/hook";

const MODULES = [
  { name: "Overview", href: "/", icon: LayoutDashboard, status: "System overview" },
  { name: "Monitoring", href: "/monitoring", icon: Activity, status: "Live stream & events" },
  { name: "Analytics", href: "/analytics", icon: BarChart3, status: "Activity summaries" },
  { name: "Reports", href: "/reports", icon: FileText, status: "Event history" },
  { name: "Cameras", href: "/cameras", icon: Camera, status: "Camera registry" },
] as const;

export function OverviewDashboard() {
  const healthQuery = useHealthQuery();
  const statusQuery = useMonitoringStatus();
  const statsQuery = useMonitoringStatistics();

  const stats = statsQuery.data;
  const engineStatus = statusQuery.data?.status ?? "idle";

  return (
    <div className="space-y-8">
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="AI Engine"
          value={engineStatus}
          valueClassName="capitalize"
          icon={
            <Badge className="text-[10px]">
              {healthQuery.data?.ai_engine_available ? "Ready" : "Standby"}
            </Badge>
          }
        />
        <StatCard label="Total Events" value={stats?.total_events ?? 0} />
        <StatCard
          label="Sitting"
          value={stats?.activity_counts.sitting ?? 0}
          valueClassName="text-emerald-600 dark:text-emerald-400"
        />
        <StatCard
          label="Standing"
          value={stats?.activity_counts.standing ?? 0}
          valueClassName="text-amber-600 dark:text-amber-400"
        />
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {MODULES.map(({ name, href, icon: Icon, status }) => (
          <Link key={name} href={href} className="group block">
            <Card className="h-full transition-colors group-hover:border-neutral-400 dark:group-hover:border-neutral-600">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{name}</CardTitle>
                <Icon className="h-4 w-4 text-neutral-500 group-hover:text-neutral-900 dark:group-hover:text-neutral-100" />
              </CardHeader>
              <CardContent>
                <p className="text-xs text-neutral-500">{status}</p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </section>
    </div>
  );
}
