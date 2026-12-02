import { apiFetch } from "@/services/api-client";
import type { Camera, CameraListResponse } from "@/types/api";

export const camerasService = {
  list: () => apiFetch<CameraListResponse>("/cameras"),
  create: (payload: { name: string; source: string; location?: string }) =>
    apiFetch<Camera>("/cameras", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  activate: (cameraId: string) =>
    apiFetch<Camera>(`/cameras/${encodeURIComponent(cameraId)}/activate`, {
      method: "POST",
    }),
  deactivate: (cameraId: string) =>
    apiFetch<Camera>(`/cameras/${encodeURIComponent(cameraId)}/deactivate`, {
      method: "POST",
    }),
};
