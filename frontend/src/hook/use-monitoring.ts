"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  DEFAULT_EVENTS_LIMIT,
  MONITORING_POLL_INTERVAL_MS,
} from "@/constants/monitoring";
import { QUERY_KEYS } from "@/lib/query-keys";
import { monitoringService } from "@/services/monitoring.service";

export function useHealthQuery() {
  return useQuery({
    queryKey: QUERY_KEYS.health,
    queryFn: monitoringService.getHealth,
  });
}

export function useMonitoringStatus() {
  return useQuery({
    queryKey: QUERY_KEYS.monitoring.status,
    queryFn: monitoringService.getStatus,
    refetchInterval: MONITORING_POLL_INTERVAL_MS,
  });
}

export function useMonitoringStatistics() {
  return useQuery({
    queryKey: QUERY_KEYS.monitoring.statistics,
    queryFn: monitoringService.getStatistics,
  });
}

export function useMonitoringEvents(limit = DEFAULT_EVENTS_LIMIT) {
  return useQuery({
    queryKey: QUERY_KEYS.monitoring.events(limit),
    queryFn: () => monitoringService.getEvents(limit),
    refetchInterval: MONITORING_POLL_INTERVAL_MS,
  });
}

export function useStartMonitoring(onStarted?: () => void) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (cameraSource: string) => monitoringService.start(cameraSource, true),
    onSuccess: () => {
      onStarted?.();
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.monitoring.all });
    },
  });
}

export function useStopMonitoring() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => monitoringService.stop(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.monitoring.all });
    },
  });
}
