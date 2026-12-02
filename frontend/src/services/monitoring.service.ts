import { API_BASE_URL } from "@/constants/api";
import { apiFetch } from "@/services/api-client";
import type {
  HealthResponse,
  MonitoringEventsResponse,
  MonitoringStatisticsResponse,
  MonitoringStatusResponse,
} from "@/types/api";

export const monitoringService = {
  getHealth: () => apiFetch<HealthResponse>("/health"),
  getStatus: () => apiFetch<MonitoringStatusResponse>("/monitoring/status"),
  getStatistics: () => apiFetch<MonitoringStatisticsResponse>("/monitoring/statistics"),
  getEvents: (limit = 100) =>
    apiFetch<MonitoringEventsResponse>(`/monitoring/events?limit=${limit}`),
  start: (cameraSource = "0", headless = true) =>
    apiFetch("/monitoring/start", {
      method: "POST",
      body: JSON.stringify({ camera_source: cameraSource, headless }),
    }),
  stop: () => apiFetch("/monitoring/stop", { method: "POST" }),
  getMjpegStreamUrl: (cameraId = "CAM-001") =>
    `${API_BASE_URL}/streams/${encodeURIComponent(cameraId)}/mjpeg`,
  getMonitoringWebSocketUrl: () => {
    const wsBase = API_BASE_URL.replace(/^http/i, "ws");
    return `${wsBase}/ws/monitoring`;
  },
};
