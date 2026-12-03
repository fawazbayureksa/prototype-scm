"use client";

import { useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  Activity,
  Columns2,
  Maximize2,
  Monitor,
  Play,
  RectangleHorizontal,
  RefreshCw,
  Square,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  useCameras,
  useFullscreen,
  useMonitoringEvents,
  useMonitoringStatistics,
  useMonitoringStatus,
  useMonitoringWebSocket,
  useStartMonitoring,
  useStopMonitoring,
} from "@/hook";
import { QUERY_KEYS } from "@/lib/query-keys";
import { cn } from "@/lib/utils";
import { monitoringService } from "@/services";
import { monitoringActions, useMonitoringStore } from "@/store";
import { formatTimeShort } from "@/utils";
import { ActivityFeedPanel } from "./activity-feed-panel";
import { CameraSourcesPanel } from "./camera-sources-panel";
import { TelemetrySummaryBox } from "./telemetry-summary-box";
import { VideoPlayerStage } from "./video-player-stage";

export function MonitoringConsole() {
  const queryClient = useQueryClient();
  const playerContainerRef = useRef<HTMLDivElement | null>(null);
  const { isFullscreen, toggleFullscreen } = useFullscreen(playerContainerRef);

  const {
    cameraSource,
    selectedCameraId,
    sizeMode,
    objectFit,
    activityFilter,
    streamNonce,
  } = useMonitoringStore();

  const statusQuery = useMonitoringStatus();
  const statsQuery = useMonitoringStatistics();
  const eventsQuery = useMonitoringEvents();
  const camerasQuery = useCameras();
  const ws = useMonitoringWebSocket(true);

  const startMutation = useStartMonitoring(() => monitoringActions.bumpStreamNonce());
  const stopMutation = useStopMonitoring();

  const status = ws.data?.status ?? statusQuery.data;
  const stats = ws.data?.statistics ?? statsQuery.data;
  const events = ws.data?.recent_events ?? eventsQuery.data?.events ?? [];
  const cameras = camerasQuery.data?.cameras ?? [];
  const isRunning = status?.status === "running";

  const activeCamera = cameras.find(
    (cam) => cam.id === selectedCameraId || cam.source === (status?.camera_source ?? cameraSource),
  );

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.key === "t" || e.key === "T") {
        monitoringActions.toggleTheaterMode();
      } else if (e.key === "f" || e.key === "F") {
        void toggleFullscreen();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [toggleFullscreen]);

  const handleRefresh = () => {
    monitoringActions.bumpStreamNonce();
    queryClient.invalidateQueries({ queryKey: QUERY_KEYS.monitoring.all });
    queryClient.invalidateQueries({ queryKey: QUERY_KEYS.cameras });
  };

  const mjpegUrl = `${monitoringService.getMjpegStreamUrl(selectedCameraId)}${
    streamNonce > 0 ? `?r=${streamNonce}` : ""
  }`;

  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:grid-rows-[auto_1fr]">
      <div
        className={cn(
          "order-1",
          sizeMode === "full"
            ? "lg:col-span-12"
            : sizeMode === "half"
              ? "lg:col-span-6"
              : "lg:col-span-8",
        )}
      >
        <VideoPlayerStage
          containerRef={playerContainerRef}
          mjpegUrl={mjpegUrl}
          cameraSource={cameraSource}
          selectedCameraId={selectedCameraId}
          activeCamera={activeCamera}
          status={status}
          isRunning={isRunning}
          wsConnected={ws.connected}
          sizeMode={sizeMode}
          objectFit={objectFit}
          isFullscreen={isFullscreen}
          trackedCount={stats?.unique_person_ids ?? 0}
          isStarting={startMutation.isPending}
          isStopping={stopMutation.isPending}
          onStart={() => startMutation.mutate(cameraSource)}
          onStop={() => stopMutation.mutate()}
          onRefresh={handleRefresh}
          onToggleObjectFit={monitoringActions.toggleObjectFit}
          onChangeSizeMode={monitoringActions.setSizeMode}
          onToggleFullscreen={() => void toggleFullscreen()}
        />
      </div>

      <div
        className={cn(
          "order-2 space-y-4",
          sizeMode === "full"
            ? "lg:col-span-8"
            : sizeMode === "half"
              ? "lg:col-span-6 lg:col-start-1"
              : "lg:col-span-8 lg:col-start-1",
        )}
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <h1 className="text-lg font-semibold tracking-tight sm:text-xl">
              {activeCamera
                ? `${activeCamera.name} — Live Classroom Monitoring`
                : `Classroom AI Stream (${selectedCameraId})`}
            </h1>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              Real-time YOLO11-Pose skeleton detection, ByteTrack multi-person ID tracking &amp;
              WebSocket telemetry
            </p>
          </div>

          <div className="flex items-center gap-1 rounded-full border border-neutral-200 bg-white p-1 shadow-2xs dark:border-neutral-800 dark:bg-neutral-900">
            <button
              type="button"
              onClick={() => monitoringActions.setSizeMode("half")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-colors",
                sizeMode === "half"
                  ? "bg-neutral-900 text-neutral-50 dark:bg-neutral-100 dark:text-neutral-900"
                  : "text-neutral-600 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800",
              )}
            >
              <Columns2 className="h-3.5 w-3.5" />
              Half
            </button>
            <button
              type="button"
              onClick={() => monitoringActions.setSizeMode("default")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-colors",
                sizeMode === "default"
                  ? "bg-neutral-900 text-neutral-50 dark:bg-neutral-100 dark:text-neutral-900"
                  : "text-neutral-600 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800",
              )}
            >
              <Monitor className="h-3.5 w-3.5" />
              Default
            </button>
            <button
              type="button"
              onClick={() => monitoringActions.setSizeMode("full")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-colors",
                sizeMode === "full"
                  ? "bg-neutral-900 text-neutral-50 dark:bg-neutral-100 dark:text-neutral-900"
                  : "text-neutral-600 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800",
              )}
            >
              <RectangleHorizontal className="h-3.5 w-3.5" />
              Full Size
            </button>
            <button
              type="button"
              onClick={() => void toggleFullscreen()}
              title="Fullscreen (F)"
              className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium text-neutral-600 transition-colors hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800"
            >
              <Maximize2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-y border-neutral-200/80 py-3 dark:border-neutral-800">
          <div className="flex items-center gap-3">
            <div
              className={cn(
                "flex h-10 w-10 shrink-0 items-center justify-center rounded-full",
                isRunning
                  ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                  : "bg-neutral-200/80 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300",
              )}
            >
              <Activity className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <p className="text-sm font-semibold">AI Vision Worker</p>
                <Badge
                  className={cn(
                    "capitalize",
                    isRunning &&
                      "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
                  )}
                >
                  {status?.status ?? "loading"}
                </Badge>
              </div>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                {isRunning
                  ? `Streaming from source "${status?.camera_source ?? cameraSource}" · Started ${formatTimeShort(status?.started_at)}`
                  : "Worker idle · Enter webcam index (0) or RTSP URL to start"}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={cameraSource}
              onChange={(e) => monitoringActions.setCameraSource(e.target.value)}
              placeholder="Source (0 or rtsp://...)"
              aria-label="Camera source"
              className="h-9 w-48 rounded-full border border-neutral-300 bg-white px-3.5 text-sm outline-none transition focus:border-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:focus:border-neutral-300"
            />
            {!isRunning ? (
              <Button
                onClick={() => startMutation.mutate(cameraSource)}
                disabled={startMutation.isPending}
                className="rounded-full px-4"
              >
                <Play className="h-4 w-4 fill-current" />
                {startMutation.isPending ? "Starting..." : "Start Monitoring"}
              </Button>
            ) : (
              <Button
                variant="outline"
                onClick={() => stopMutation.mutate()}
                disabled={stopMutation.isPending}
                className="rounded-full border-red-200 text-red-600 hover:bg-red-50 dark:border-red-900/60 dark:text-red-400 dark:hover:bg-red-950/50"
              >
                <Square className="h-3.5 w-3.5 fill-current" />
                {stopMutation.isPending ? "Stopping..." : "Stop"}
              </Button>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={handleRefresh}
              className="rounded-full px-3"
            >
              <RefreshCw className="h-4 w-4" />
              Refresh
            </Button>
          </div>
        </div>

        {(status?.last_error || startMutation.isError || stopMutation.isError) && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
            {status?.last_error
              ? `Engine error: ${status.last_error}`
              : ((startMutation.error || stopMutation.error) as Error)?.message}
          </div>
        )}

        <TelemetrySummaryBox stats={stats} />
      </div>

      <aside
        className={cn(
          "order-3 space-y-4",
          sizeMode === "full"
            ? "lg:col-span-4"
            : sizeMode === "half"
              ? "lg:col-span-6 lg:col-start-7 lg:row-span-2 lg:row-start-1"
              : "lg:col-span-4 lg:col-start-9 lg:row-span-2 lg:row-start-1",
        )}
      >
        <ActivityFeedPanel
          events={events}
          wsConnected={ws.connected}
          activityFilter={activityFilter}
          onChangeFilter={monitoringActions.setActivityFilter}
        />
        <CameraSourcesPanel
          cameras={cameras}
          selectedCameraId={selectedCameraId}
          cameraSource={cameraSource}
          onSelectCamera={monitoringActions.selectCamera}
        />
      </aside>
    </div>
  );
}
