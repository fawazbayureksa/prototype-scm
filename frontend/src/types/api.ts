export type MonitoringRunStatus = "idle" | "running" | "error";

export interface HealthResponse {
  status: string;
  service: string;
  version: string;
  environment: string;
  database: string;
  ai_engine_available: boolean;
}

export interface MonitoringStatusResponse {
  status: MonitoringRunStatus;
  pid: number | null;
  camera_source: string | null;
  started_at: string | null;
  last_error: string | null;
}

export interface MonitoringEvent {
  camera_id: string;
  session_id: string;
  timestamp: string;
  event_type: string;
  person_id: number;
  activity: "sitting" | "standing" | "unknown";
  confidence: number | null;
}

export interface MonitoringEventsResponse {
  total: number;
  events: MonitoringEvent[];
}

export interface MonitoringStatisticsResponse {
  source_file: string;
  total_events: number;
  unique_person_ids: number;
  activity_counts: {
    sitting: number;
    standing: number;
    unknown: number;
  };
  latest_event_timestamp: string | null;
  is_placeholder: boolean;
  note: string | null;
}

export interface Camera {
  id: string;
  name: string;
  source: string;
  location: string | null;
  status: "active" | "inactive" | "error";
}

export interface CameraListResponse {
  cameras: Camera[];
  is_placeholder: boolean;
  note: string | null;
}
