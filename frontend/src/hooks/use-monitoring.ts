"use client";

import { useQuery } from "@tanstack/react-query";
import { monitoringService } from "@/services/monitoring.service";

export function useHealthQuery() {
  return useQuery({
    queryKey: ["health"],
    queryFn: monitoringService.getHealth,
  });
}

export function useMonitoringStatus() {
  return useQuery({
    queryKey: ["monitoring", "status"],
    queryFn: monitoringService.getStatus,
    refetchInterval: 5000,
  });
}

export function useMonitoringStatistics() {
  return useQuery({
    queryKey: ["monitoring", "statistics"],
    queryFn: monitoringService.getStatistics,
  });
}
