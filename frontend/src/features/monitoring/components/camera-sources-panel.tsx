"use client";

import Link from "next/link";
import { Camera as CameraIcon } from "lucide-react";
import { DEFAULT_CAMERA_ID, DEFAULT_CAMERA_SOURCE } from "@/constants/monitoring";
import { cn } from "@/lib/utils";
import type { Camera } from "@/types/api";

interface CameraSourcesPanelProps {
  cameras: Camera[];
  selectedCameraId: string;
  cameraSource: string;
  onSelectCamera: (cameraId: string, source: string) => void;
}

export function CameraSourcesPanel({
  cameras,
  selectedCameraId,
  cameraSource,
  onSelectCamera,
}: CameraSourcesPanelProps) {
  return (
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
        <button
          type="button"
          onClick={() => onSelectCamera(DEFAULT_CAMERA_ID, DEFAULT_CAMERA_SOURCE)}
          className={cn(
            "flex w-full items-center gap-3 rounded-xl p-2 text-left transition",
            selectedCameraId === DEFAULT_CAMERA_ID && cameraSource === DEFAULT_CAMERA_SOURCE
              ? "bg-neutral-100 ring-1 ring-neutral-300 dark:bg-neutral-900 dark:ring-neutral-700"
              : "hover:bg-neutral-50 dark:hover:bg-neutral-900/60",
          )}
        >
          <div className="flex aspect-video w-24 shrink-0 items-center justify-center rounded-lg bg-neutral-900 text-neutral-300">
            <CameraIcon className="h-4 w-4" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold">
              Default Webcam ({DEFAULT_CAMERA_ID})
            </p>
            <p className="truncate text-[11px] text-neutral-500">
              Local device · source: {DEFAULT_CAMERA_SOURCE}
            </p>
          </div>
        </button>

        {cameras.map((cam) => {
          const isSelected = selectedCameraId === cam.id && cameraSource === cam.source;
          return (
            <button
              key={cam.id}
              type="button"
              onClick={() => onSelectCamera(cam.id, cam.source)}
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
  );
}
