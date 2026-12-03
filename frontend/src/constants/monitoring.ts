export const DEFAULT_CAMERA_ID = "CAM-001";
export const DEFAULT_CAMERA_SOURCE = "0";
export const MONITORING_POLL_INTERVAL_MS = 5000;
export const DEFAULT_EVENTS_LIMIT = 50;

export const ACTIVITY_FILTERS = ["all", "sitting", "standing"] as const;
export type ActivityFilter = (typeof ACTIVITY_FILTERS)[number];

export type PlayerSizeMode = "half" | "default" | "full";
export type VideoObjectFit = "contain" | "cover";
