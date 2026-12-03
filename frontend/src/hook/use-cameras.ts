"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { QUERY_KEYS } from "@/lib/query-keys";
import { camerasService } from "@/services/cameras.service";

export function useCameras() {
  return useQuery({
    queryKey: QUERY_KEYS.cameras,
    queryFn: camerasService.list,
  });
}

export function useCreateCamera(onCreated?: () => void) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: camerasService.create,
    onSuccess: () => {
      onCreated?.();
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.cameras });
    },
  });
}

export function useActivateCamera() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: camerasService.activate,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.cameras });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.monitoring.all });
    },
  });
}

export function useDeactivateCamera() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: camerasService.deactivate,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.cameras });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.monitoring.all });
    },
  });
}
