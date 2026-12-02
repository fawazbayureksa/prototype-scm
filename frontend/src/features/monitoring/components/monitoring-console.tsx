"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Play, RefreshCw, Square, Wifi, WifiOff } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useMonitoringStatus, useMonitoringStatistics } from "@/hooks/use-monitoring";
import { useMonitoringWebSocket } from "@/hooks/use-monitoring-ws";
import { monitoringService } from "@/services/monitoring.service";

export function MonitoringConsole() {
  const queryClient = useQueryClient();
  const [cameraSource, setCameraSource] = useState("0");

  const statusQuery = useMonitoringStatus();
  const statsQuery = useMonitoringStatistics();
  const eventsQuery = useQuery({
    queryKey: ["monitoring", "events"],
    queryFn: () => monitoringService.getEvents(20),
    refetchInterval: 5000,
  });
  const ws = useMonitoringWebSocket(true);

  const status = ws.data?.status ?? statusQuery.data;
  const stats = ws.data?.statistics ?? statsQuery.data;
  const events = ws.data?.recent_events ?? eventsQuery.data?.events ?? [];
  const isRunning = status?.status === "running";

  const startMutation = useMutation({
    mutationFn: () => monitoringService.start(cameraSource, true),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["monitoring"] });
    },
  });

  const stopMutation = useMutation({
    mutationFn: () => monitoringService.stop(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["monitoring"] });
    },
  });

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <div className="space-y-1">
            <CardTitle className="text-base">AI Engine Control</CardTitle>
            <p className="text-xs text-neutral-500">
              Starts or stops the Python CV worker and connects to MJPEG + WebSocket channels.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge className="gap-1">
              {ws.connected ? (
                <>
                  <Wifi className="h-3 w-3 text-emerald-600" /> WS Live
                </>
              ) : (
                <>
                  <WifiOff className="h-3 w-3 text-neutral-400" /> Polling
                </>
              )}
            </Badge>
            <Badge>{status?.status ?? "loading"}</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex flex-wrap items-center gap-3">
            <input
              type="text"
              value={cameraSource}
              onChange={(e) => setCameraSource(e.target.value)}
              placeholder="Camera source (0 or rtsp://...)"
              className="h-9 w-56 rounded-md border border-neutral-200 bg-transparent px-3 text-sm dark:border-neutral-800"
            />
            <Button
              onClick={() => startMutation.mutate()}
              disabled={isRunning || startMutation.isPending}
            >
              <Play className="h-4 w-4" />
              {startMutation.isPending ? "Starting..." : "Start Monitoring"}
            </Button>
            <Button
              variant="outline"
              onClick={() => stopMutation.mutate()}
              disabled={!isRunning || stopMutation.isPending}
            >
              <Square className="h-4 w-4" />
              {stopMutation.isPending ? "Stopping..." : "Stop"}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => queryClient.invalidateQueries({ queryKey: ["monitoring"] })}
            >
              <RefreshCw className="h-4 w-4" />
              Refresh
            </Button>
          </div>
          {status?.last_error && (
            <p className="text-xs text-red-600">Engine error: {status.last_error}</p>
          )}
          {(startMutation.isError || stopMutation.isError) && (
            <p className="text-xs text-red-600">
              {((startMutation.error || stopMutation.error) as Error).message}
            </p>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-neutral-500">Total Events</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold">{stats?.total_events ?? 0}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-neutral-500">Sitting</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold">{stats?.activity_counts.sitting ?? 0}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-neutral-500">Standing</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold">{stats?.activity_counts.standing ?? 0}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-neutral-500">Unique IDs</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold">{stats?.unique_person_ids ?? 0}</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Live Video Stream (MJPEG)</CardTitle>
          </CardHeader>
          <CardContent>
            {isRunning ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={monitoringService.getMjpegStreamUrl("CAM-001")}
                alt="Live AI Classroom Monitoring MJPEG Stream"
                className="w-full rounded-lg border border-neutral-200 object-cover dark:border-neutral-800"
              />
            ) : (
              <div className="flex h-56 items-center justify-center rounded-lg border border-dashed border-neutral-300 text-sm text-neutral-500 dark:border-neutral-800">
                Start monitoring to view the live MJPEG stream.
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Recent Activity Events</CardTitle>
          </CardHeader>
          <CardContent>
            {events.length === 0 ? (
              <p className="text-sm text-neutral-500">No activity events recorded yet.</p>
            ) : (
              <div className="max-h-64 overflow-y-auto divide-y divide-neutral-200 dark:divide-neutral-800">
                {events
                  .slice()
                  .reverse()
                  .map((ev, idx) => (
                    <div
                      key={`${ev.timestamp}-${ev.person_id}-${idx}`}
                      className="flex items-center justify-between py-2 text-xs"
                    >
                      <div>
                        <span className="font-medium">Person #{ev.person_id}</span>
                        <span className="ml-2 text-neutral-500">{ev.timestamp}</span>
                      </div>
                      <Badge>{ev.activity}</Badge>
                    </div>
                  ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
