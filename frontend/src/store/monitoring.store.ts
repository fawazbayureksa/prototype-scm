"use client";

import { useSyncExternalStore } from "react";
import {
  DEFAULT_CAMERA_ID,
  DEFAULT_CAMERA_SOURCE,
  type ActivityFilter,
  type PlayerSizeMode,
  type VideoObjectFit,
} from "@/constants/monitoring";

export interface MonitoringUIState {
  cameraSource: string;
  selectedCameraId: string;
  sizeMode: PlayerSizeMode;
  objectFit: VideoObjectFit;
  activityFilter: ActivityFilter;
  streamNonce: number;
}

let state: MonitoringUIState = {
  cameraSource: DEFAULT_CAMERA_SOURCE,
  selectedCameraId: DEFAULT_CAMERA_ID,
  sizeMode: "default",
  objectFit: "contain",
  activityFilter: "all",
  streamNonce: 0,
};

const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) {
    listener();
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): MonitoringUIState {
  return state;
}

export const monitoringActions = {
  setCameraSource(cameraSource: string) {
    state = { ...state, cameraSource };
    emit();
  },
  selectCamera(cameraId: string, source: string) {
    state = { ...state, selectedCameraId: cameraId, cameraSource: source };
    emit();
  },
  setSizeMode(sizeMode: PlayerSizeMode) {
    state = { ...state, sizeMode };
    emit();
  },
  toggleTheaterMode() {
    state = { ...state, sizeMode: state.sizeMode === "full" ? "default" : "full" };
    emit();
  },
  toggleObjectFit() {
    state = { ...state, objectFit: state.objectFit === "contain" ? "cover" : "contain" };
    emit();
  },
  setActivityFilter(activityFilter: ActivityFilter) {
    state = { ...state, activityFilter };
    emit();
  },
  bumpStreamNonce() {
    state = { ...state, streamNonce: state.streamNonce + 1 };
    emit();
  },
};

export function useMonitoringStore(): MonitoringUIState {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}
