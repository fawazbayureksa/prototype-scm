"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Activity,
  Camera as CameraIcon,
  Columns2,
  Expand,
  Maximize2,
  Minimize2,
  Monitor,
  Play,
  RectangleHorizontal,
  RefreshCw,
  Shrink,
  Square,
  Users,
  Video,
  Wifi,
  WifiOff,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useMonitoringStatistics, useMonitoringStatus } from "@/hooks/use-monitoring";
import { useMonitoringWebSocket } from "@/hooks/use-monitoring-ws";
import { cn } from "@/lib/utils";
import { camerasService } from "@/services/cameras.service";
import { monitoringService } from "@/services/monitoring.service";

type PlayerSizeMode = "half" | "default" | "full";
type ActivityFilter = "all" | "sitting" | "standing";

function formatTimeShort(value: string | null | undefined): string {
  if (!value) return "—";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  return parsed.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

export function MonitoringConsole() {
  const queryClient = useQueryClient();
  const playerContainerRef = useRef<HTMLDivElement | null>(null);

  const [cameraSource, setCameraSource] = useState("0");
  const [selectedCameraId, setSelectedCameraId] = useState("CAM-001");
  const [sizeMode, setSizeMode] = useState<PlayerSizeMode>("default");
  const [objectFit, setObjectFit] = useState<"contain" | "cover">("contain");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [streamNonce, setStreamNonce] = useState(0);
  const [activityFilter, setActivityFilter] = useState<ActivityFilter>("all");

  const statusQuery = useMonitoringStatus();
  const statsQuery = useMonitoringStatistics();
  const eventsQuery = useQuery({
    queryKey: ["monitoring", "events"],
    queryFn: () => monitoringService.getEvents(50),
    refetchInterval: 5000,
  });
  const camerasQuery = useQuery({
    queryKey: ["cameras"],
    queryFn: camerasService.list,
  });
  const ws = useMonitoringWebSocket(true);

  const status = ws.data?.status ?? statusQuery.data;
  const stats = ws.data?.statistics ?? statsQuery.data;
  const events = ws.data?.recent_events ?? eventsQuery.data?.events ?? [];
  const cameras = camerasQuery.data?.cameras ?? [];
  const isRunning = status?.status === "running";

  const activeCamera = cameras.find(
    (cam) => cam.id === selectedCameraId || cam.source === (status?.camera_source ?? cameraSource),
  );

  const toggleFullscreen = useCallback(async () => {
    const el = playerContainerRef.current;
    if (!el) return;
    try {
      if (!document.fullscreenElement) {
        await el.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore browser fullscreen permission errors
    }
  }, []);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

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
        setSizeMode((prev) => (prev === "full" ? "default" : "full"));
      } else if (e.key === "f" || e.key === "F") {
        void toggleFullscreen();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [toggleFullscreen]);

  const startMutation = useMutation({
    mutationFn: () => monitoringService.start(cameraSource, true),
    onSuccess: () => {
      setStreamNonce((n) => n + 1);
      queryClient.invalidateQueries({ queryKey: ["monitoring"] });
    },
  });

  const stopMutation = useMutation({
    mutationFn: () => monitoringService.stop(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["monitoring"] });
    },
  });

  const handleRefresh = () => {
    setStreamNonce((n) => n + 1);
    queryClient.invalidateQueries({ queryKey: ["monitoring"] });
    queryClient.invalidateQueries({ queryKey: ["cameras"] });
  };

  const sittingCount = stats?.activity_counts.sitting ?? 0;
  const standingCount = stats?.activity_counts.standing ?? 0;
  const knownTotal = sittingCount + standingCount;
  const sittingPct = knownTotal > 0 ? Math.round((sittingCount / knownTotal) * 100) : 0;
  const standingPct = knownTotal > 0 ? 100 - sittingPct : 0;

  const filteredEvents = events
    .slice()
    .reverse()
    .filter((ev) => (activityFilter === "all" ? true : ev.activity === activityFilter));

  const mjpegUrl = `${monitoringService.getMjpegStreamUrl(selectedCameraId)}${
    streamNonce > 0 ? `?r=${streamNonce}` : ""
  }`;

  const renderVideoStage = () => (
    <div
      ref={playerContainerRef}
      className={cn(
        "group relative w-full overflow-hidden bg-neutral-950 text-neutral-50 shadow-sm ring-1 ring-neutral-900/10 dark:ring-neutral-800",
        isFullscreen
          ? "flex h-screen w-screen items-center justify-center rounded-none"
          : sizeMode === "full"
            ? "aspect-video max-h-[78vh] min-h-[320px] rounded-2xl"
            : "aspect-video min-h-[260px] rounded-2xl",
      )}
    >
      {/* Top Status Overlay */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-center justify-between bg-gradient-to-b from-black/75 via-black/25 to-transparent px-4 py-3">
        <div className="flex items-center gap-2">
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider",
              isRunning
                ? "bg-red-600 text-white"
                : status?.status === "error"
                  ? "bg-amber-600 text-white"
                  : "bg-neutral-800/90 text-neutral-300",
            )}
          >
            <span
              className={cn(
                "h-1.5 w-1.5 rounded-full",
                isRunning ? "animate-pulse bg-white" : "bg-neutral-400",
              )}
            />
            {isRunning ? "LIVE" : status?.status ?? "OFFLINE"}
          </span>
          <span className="rounded-md bg-black/55 px-2.5 py-0.5 text-xs font-medium text-neutral-200 backdrop-blur-sm">
            {activeCamera ? activeCamera.name : selectedCameraId} · src:{" "}
            {status?.camera_source ?? cameraSource}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-black/55 px-2.5 py-0.5 text-xs text-neutral-200 backdrop-blur-sm">
            {ws.connected ? (
              <>
                <Wifi className="h-3 w-3 text-emerald-400" />
                WS Live
              </>
            ) : (
              <>
                <WifiOff className="h-3 w-3 text-neutral-400" />
                Polling
              </>
            )}
          </span>
        </div>
      </div>

      {/* Main Video Canvas */}
      {isRunning ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={mjpegUrl}
          alt="Live AI Classroom Monitoring MJPEG Stream"
          className={cn(
            "h-full w-full select-none transition-all",
            objectFit === "contain" ? "object-contain" : "object-cover",
          )}
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center gap-4 px-6 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-neutral-900 ring-1 ring-neutral-800">
            <Video className="h-7 w-7 text-neutral-400" />
          </div>
          <div className="max-w-md space-y-1">
            <p className="text-base font-medium text-neutral-100">
              Classroom video stream is offline
            </p>
            <p className="text-xs text-neutral-400">
              Ready to launch YOLO11-Pose + ByteTrack on source{" "}
              <code className="rounded bg-neutral-900 px-1.5 py-0.5 text-neutral-200">
                {cameraSource || "0"}
              </code>
              .
            </p>
          </div>
          <Button
            onClick={() => startMutation.mutate()}
            disabled={startMutation.isPending}
            className="rounded-full bg-red-600 px-5 text-white hover:bg-red-500 dark:bg-red-600 dark:text-white dark:hover:bg-red-500"
          >
            <Play className="h-4 w-4 fill-current" />
            {startMutation.isPending ? "Starting Engine..." : "Start Live Stream"}
          </Button>
        </div>
      )}

      {/* YouTube-Style Bottom Player Controls */}
      <div
        className={cn(
          "absolute inset-x-0 bottom-0 z-20 flex flex-wrap items-center justify-between gap-2 bg-gradient-to-t from-black/85 via-black/45 to-transparent px-4 py-3 transition-opacity",
          isRunning ? "opacity-100 sm:opacity-0 sm:group-hover:opacity-100 focus-within:opacity-100" : "opacity-100",
        )}
      >
        <div className="flex items-center gap-1.5">
          {isRunning ? (
            <button
              type="button"
              onClick={() => stopMutation.mutate()}
              disabled={stopMutation.isPending}
              title="Stop monitoring"
              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-white/15 px-3 text-xs font-medium text-white backdrop-blur-sm transition hover:bg-white/25 disabled:opacity-50"
            >
              <Square className="h-3.5 w-3.5 fill-current" />
              {stopMutation.isPending ? "Stopping..." : "Stop"}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => startMutation.mutate()}
              disabled={startMutation.isPending}
              title="Start monitoring"
              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-white/15 px-3 text-xs font-medium text-white backdrop-blur-sm transition hover:bg-white/25 disabled:opacity-50"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              {startMutation.isPending ? "Starting..." : "Play"}
            </button>
          )}

          <button
            type="button"
            onClick={handleRefresh}
            title="Reconnect stream & refresh telemetry"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-neutral-200 transition hover:bg-white/15 hover:text-white"
          >
            <RefreshCw className="h-3.5 w-3.5" />
          </button>

          <span className="ml-1 hidden text-xs text-neutral-300 sm:inline">
            {isRunning
              ? `PID ${status?.pid ?? "—"} · ${stats?.unique_person_ids ?? 0} tracked`
              : "Idle"}
          </span>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setObjectFit((prev) => (prev === "contain" ? "cover" : "contain"))}
            title={objectFit === "contain" ? "Switch to fill crop" : "Switch to fit frame"}
            className="inline-flex h-8 items-center gap-1 rounded-lg px-2.5 text-xs font-medium text-neutral-200 transition hover:bg-white/15 hover:text-white"
          >
            {objectFit === "contain" ? (
              <>
                <Expand className="h-3.5 w-3.5" />
                <span className="hidden md:inline">Fit</span>
              </>
            ) : (
              <>
                <Shrink className="h-3.5 w-3.5" />
                <span className="hidden md:inline">Fill</span>
              </>
            )}
          </button>

          {!isFullscreen && (
            <div className="flex items-center rounded-lg bg-black/50 p-0.5 backdrop-blur-sm">
              <button
                type="button"
                onClick={() => setSizeMode("half")}
                title="Half size (50/50 split)"
                className={cn(
                  "inline-flex h-7 items-center gap-1 rounded-md px-2 text-xs font-medium transition",
                  sizeMode === "half"
                    ? "bg-white text-neutral-950"
                    : "text-neutral-300 hover:text-white",
                )}
              >
                <Columns2 className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Half</span>
              </button>
              <button
                type="button"
                onClick={() => setSizeMode("default")}
                title="Standard YouTube view"
                className={cn(
                  "inline-flex h-7 items-center gap-1 rounded-md px-2 text-xs font-medium transition",
                  sizeMode === "default"
                    ? "bg-white text-neutral-950"
                    : "text-neutral-300 hover:text-white",
                )}
              >
                <Monitor className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Standard</span>
              </button>
              <button
                type="button"
                onClick={() => setSizeMode("full")}
                title="Full width theater mode (T)"
                className={cn(
                  "inline-flex h-7 items-center gap-1 rounded-md px-2 text-xs font-medium transition",
                  sizeMode === "full"
                    ? "bg-white text-neutral-950"
                    : "text-neutral-300 hover:text-white",
                )}
              >
                <RectangleHorizontal className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Full Width</span>
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => void toggleFullscreen()}
            title={isFullscreen ? "Exit fullscreen (F)" : "Fullscreen (F)"}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-neutral-200 transition hover:bg-white/15 hover:text-white"
          >
            {isFullscreen ? (
              <Minimize2 className="h-4 w-4" />
            ) : (
              <Maximize2 className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>
    </div>
  );

  const renderPrimaryDetails = () => (
    <div className="space-y-4">
      {/* Stream Title + Visible Layout Switcher */}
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

        {/* Always-accessible Video Size Pill Bar */}
        <div className="flex items-center gap-1 rounded-full border border-neutral-200 bg-white p-1 shadow-2xs dark:border-neutral-800 dark:bg-neutral-900">
          <button
            type="button"
            onClick={() => setSizeMode("half")}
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
            onClick={() => setSizeMode("default")}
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
            onClick={() => setSizeMode("full")}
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

      {/* YouTube Channel / Engine Action Row */}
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
            onChange={(e) => setCameraSource(e.target.value)}
            placeholder="Source (0 or rtsp://...)"
            aria-label="Camera source"
            className="h-9 w-48 rounded-full border border-neutral-300 bg-white px-3.5 text-sm outline-none transition focus:border-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:focus:border-neutral-300"
          />
          {!isRunning ? (
            <Button
              onClick={() => startMutation.mutate()}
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

      {/* Error Banner */}
      {(status?.last_error || startMutation.isError || stopMutation.isError) && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
          {status?.last_error
            ? `Engine error: ${status.last_error}`
            : ((startMutation.error || stopMutation.error) as Error)?.message}
        </div>
      )}

      {/* YouTube Description-Style Telemetry Box */}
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
          <div className="rounded-xl bg-white p-3 shadow-2xs ring-1 ring-neutral-200/70 dark:bg-neutral-950 dark:ring-neutral-800">
            <p className="text-[11px] font-medium text-neutral-500">Total Events</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums">
              {stats?.total_events ?? 0}
            </p>
          </div>
          <div className="rounded-xl bg-white p-3 shadow-2xs ring-1 ring-neutral-200/70 dark:bg-neutral-950 dark:ring-neutral-800">
            <p className="text-[11px] font-medium text-neutral-500">Sitting</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">
              {sittingCount}
            </p>
          </div>
          <div className="rounded-xl bg-white p-3 shadow-2xs ring-1 ring-neutral-200/70 dark:bg-neutral-950 dark:ring-neutral-800">
            <p className="text-[11px] font-medium text-neutral-500">Standing</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums text-amber-600 dark:text-amber-400">
              {standingCount}
            </p>
          </div>
          <div className="rounded-xl bg-white p-3 shadow-2xs ring-1 ring-neutral-200/70 dark:bg-neutral-950 dark:ring-neutral-800">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-medium text-neutral-500">Unique IDs</p>
              <Users className="h-3.5 w-3.5 text-neutral-400" />
            </div>
            <p className="mt-1 text-2xl font-semibold tabular-nums">
              {stats?.unique_person_ids ?? 0}
            </p>
          </div>
        </div>

        {/* Posture Distribution Bar */}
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
    </div>
  );

  const renderSidebar = () => (
    <aside className="space-y-4">
      {/* YouTube Live-Chat Style Activity Feed */}
      <div className="flex flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-950">
        <div className="flex items-center justify-between border-b border-neutral-200 px-4 py-3 dark:border-neutral-800">
          <div className="flex items-center gap-2">
            <span
              className={cn(
                "h-2 w-2 rounded-full",
                ws.connected ? "animate-pulse bg-emerald-500" : "bg-neutral-400",
              )}
            />
            <h2 className="text-sm font-semibold">Live Activity Feed</h2>
          </div>
          <Badge>{filteredEvents.length}</Badge>
        </div>

        {/* Filter Chips */}
        <div className="flex items-center gap-1.5 border-b border-neutral-100 px-4 py-2 dark:border-neutral-900">
          {(["all", "sitting", "standing"] as const).map((filter) => (
            <button
              key={filter}
              type="button"
              onClick={() => setActivityFilter(filter)}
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
            <div className="flex h-full flex-col items-center justify-center text-center text-xs text-neutral-500">
              <p>No activity events recorded yet.</p>
              <p className="mt-1 text-[11px] text-neutral-400">
                Events stream automatically once monitoring starts.
              </p>
            </div>
          ) : (
            <div className="space-y-1">
              {filteredEvents.map((ev, idx) => (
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
                        {typeof ev.confidence === "number"
                          ? ` · ${Math.round(ev.confidence * 100)}%`
                          : ""}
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
              ))}
            </div>
          )}
        </div>
      </div>

      {/* YouTube "Up Next" Style Camera Switcher */}
      <div className="rounded-2xl border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-950">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold">Camera Sources</h2>
          <Link
            href="/cameras"
            className="text-xs font-medium text-neutral-600 underline-offset-4 hover:text-neutral-950 hover:underline dark:text-neutral-400 dark:hover:text-neutral-100"
          >
            Manage Cameras
          </Link>
        </div>

        <div className="space-y-2">
          {/* Default Local Webcam Card */}
          <button
            type="button"
            onClick={() => {
              setSelectedCameraId("CAM-001");
              setCameraSource("0");
            }}
            className={cn(
              "flex w-full items-center gap-3 rounded-xl p-2 text-left transition",
              selectedCameraId === "CAM-001" && cameraSource === "0"
                ? "bg-neutral-100 ring-1 ring-neutral-300 dark:bg-neutral-900 dark:ring-neutral-700"
                : "hover:bg-neutral-50 dark:hover:bg-neutral-900/60",
            )}
          >
            <div className="flex aspect-video w-24 shrink-0 items-center justify-center rounded-lg bg-neutral-900 text-neutral-300">
              <CameraIcon className="h-4 w-4" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold">Default Webcam (CAM-001)</p>
              <p className="truncate text-[11px] text-neutral-500">Local device · source: 0</p>
            </div>
          </button>

          {cameras.map((cam) => {
            const isSelected = selectedCameraId === cam.id && cameraSource === cam.source;
            return (
              <button
                key={cam.id}
                type="button"
                onClick={() => {
                  setSelectedCameraId(cam.id);
                  setCameraSource(cam.source);
                }}
                className={cn(
                  "flex w-full items-center gap-3 rounded-xl p-2 text-left transition",
                  isSelected
                    ? "bg-neutral-100 ring-1 ring-neutral-300 dark:bg-neutral-900 dark:ring-neutral-700"
                    : "hover:bg-neutral-50 dark:hover:bg-neutral-900/60",
                )}
              >
                <div className="relative flex aspect-video w-24 shrink-0 items-center justify-center rounded-lg bg-neutral-900 text-neutral-300">
                  <CameraIcon className="h-4 w-4" />
                  {cam.status === "active" && (
                    <span className="absolute bottom-1 right-1 rounded bg-emerald-600 px-1 text-[9px] font-semibold uppercase text-white">
                      Active
                    </span>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-semibold">{cam.name}</p>
                  <p className="truncate text-[11px] text-neutral-500">
                    src: {cam.source}
                    {cam.location ? ` · ${cam.location}` : ""}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </aside>
  );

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
        {renderVideoStage()}
      </div>

      <div
        className={cn(
          "order-2",
          sizeMode === "full"
            ? "lg:col-span-8"
            : sizeMode === "half"
              ? "lg:col-span-6 lg:col-start-1"
              : "lg:col-span-8 lg:col-start-1",
        )}
      >
        {renderPrimaryDetails()}
      </div>

      <div
        className={cn(
          "order-3",
          sizeMode === "full"
            ? "lg:col-span-4"
            : sizeMode === "half"
              ? "lg:col-span-6 lg:col-start-7 lg:row-span-2 lg:row-start-1"
              : "lg:col-span-4 lg:col-start-9 lg:row-span-2 lg:row-start-1",
        )}
      >
        {renderSidebar()}
      </div>
    </div>
  );
}
