"use client";

import type { RefObject } from "react";
import {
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
  Video,
  Wifi,
  WifiOff,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { StatusDot } from "@/components/ui/status-dot";
import type { PlayerSizeMode, VideoObjectFit } from "@/constants/monitoring";
import { cn } from "@/lib/utils";
import type { Camera, MonitoringStatusResponse } from "@/types/api";

interface VideoPlayerStageProps {
  containerRef: RefObject<HTMLDivElement | null>;
  mjpegUrl: string;
  cameraSource: string;
  selectedCameraId: string;
  activeCamera?: Camera;
  status?: MonitoringStatusResponse;
  isRunning: boolean;
  wsConnected: boolean;
  sizeMode: PlayerSizeMode;
  objectFit: VideoObjectFit;
  isFullscreen: boolean;
  trackedCount: number;
  isStarting: boolean;
  isStopping: boolean;
  onStart: () => void;
  onStop: () => void;
  onRefresh: () => void;
  onToggleObjectFit: () => void;
  onChangeSizeMode: (mode: PlayerSizeMode) => void;
  onToggleFullscreen: () => void;
}

export function VideoPlayerStage({
  containerRef,
  mjpegUrl,
  cameraSource,
  selectedCameraId,
  activeCamera,
  status,
  isRunning,
  wsConnected,
  sizeMode,
  objectFit,
  isFullscreen,
  trackedCount,
  isStarting,
  isStopping,
  onStart,
  onStop,
  onRefresh,
  onToggleObjectFit,
  onChangeSizeMode,
  onToggleFullscreen,
}: VideoPlayerStageProps) {
  return (
    <div
      ref={containerRef}
      className={cn(
        "group relative w-full overflow-hidden bg-neutral-950 text-neutral-50 shadow-sm ring-1 ring-neutral-900/10 dark:ring-neutral-800",
        isFullscreen
          ? "flex h-screen w-screen items-center justify-center rounded-none"
          : sizeMode === "full"
            ? "aspect-video max-h-[78vh] min-h-[320px] rounded-2xl"
            : "aspect-video min-h-[260px] rounded-2xl",
      )}
    >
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
            <StatusDot
              active={isRunning}
              activeClassName="bg-white"
              inactiveClassName="bg-neutral-400"
              className="h-1.5 w-1.5"
            />
            {isRunning ? "LIVE" : status?.status ?? "OFFLINE"}
          </span>
          <span className="rounded-md bg-black/55 px-2.5 py-0.5 text-xs font-medium text-neutral-200 backdrop-blur-sm">
            {activeCamera ? activeCamera.name : selectedCameraId} · src:{" "}
            {status?.camera_source ?? cameraSource}
          </span>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full bg-black/55 px-2.5 py-0.5 text-xs text-neutral-200 backdrop-blur-sm">
          {wsConnected ? (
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
            onClick={onStart}
            disabled={isStarting}
            className="rounded-full bg-red-600 px-5 text-white hover:bg-red-500 dark:bg-red-600 dark:text-white dark:hover:bg-red-500"
          >
            <Play className="h-4 w-4 fill-current" />
            {isStarting ? "Starting Engine..." : "Start Live Stream"}
          </Button>
        </div>
      )}

      <div
        className={cn(
          "absolute inset-x-0 bottom-0 z-20 flex flex-wrap items-center justify-between gap-2 bg-gradient-to-t from-black/85 via-black/45 to-transparent px-4 py-3 transition-opacity",
          isRunning
            ? "opacity-100 sm:opacity-0 sm:group-hover:opacity-100 focus-within:opacity-100"
            : "opacity-100",
        )}
      >
        <div className="flex items-center gap-1.5">
          {isRunning ? (
            <button
              type="button"
              onClick={onStop}
              disabled={isStopping}
              title="Stop monitoring"
              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-white/15 px-3 text-xs font-medium text-white backdrop-blur-sm transition hover:bg-white/25 disabled:opacity-50"
            >
              <Square className="h-3.5 w-3.5 fill-current" />
              {isStopping ? "Stopping..." : "Stop"}
            </button>
          ) : (
            <button
              type="button"
              onClick={onStart}
              disabled={isStarting}
              title="Start monitoring"
              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-white/15 px-3 text-xs font-medium text-white backdrop-blur-sm transition hover:bg-white/25 disabled:opacity-50"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              {isStarting ? "Starting..." : "Play"}
            </button>
          )}

          <button
            type="button"
            onClick={onRefresh}
            title="Reconnect stream & refresh telemetry"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-neutral-200 transition hover:bg-white/15 hover:text-white"
          >
            <RefreshCw className="h-3.5 w-3.5" />
          </button>

          <span className="ml-1 hidden text-xs text-neutral-300 sm:inline">
            {isRunning
              ? `PID ${status?.pid ?? "—"} · ${trackedCount} tracked`
              : "Idle"}
          </span>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onToggleObjectFit}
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
                onClick={() => onChangeSizeMode("half")}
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
                onClick={() => onChangeSizeMode("default")}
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
                onClick={() => onChangeSizeMode("full")}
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
            onClick={onToggleFullscreen}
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
}
