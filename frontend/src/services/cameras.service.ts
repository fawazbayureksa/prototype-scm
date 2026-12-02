import { apiFetch } from "@/services/api-client";
import type { Camera, CameraListResponse } from "@/types/api";

export const camerasService = {
  list: () => apiFetch<CameraListResponse>("/cameras"),
  create: (payload: { name: string; source: string; location?: string }) =>
    apiFetch<Camera>("/cameras", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
};
