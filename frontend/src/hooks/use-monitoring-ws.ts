"use client";

import { useEffect, useState } from "react";
import { monitoringService } from "@/services/monitoring.service";
import type {
  MonitoringEvent,
  MonitoringStatisticsResponse,
  MonitoringStatusResponse,
} from "@/types/api";

export interface MonitoringStreamPayload {
  status: MonitoringStatusResponse;
  statistics: MonitoringStatisticsResponse;
  recent_events: MonitoringEvent[];
}

export function useMonitoringWebSocket(enabled = true) {
  const [data, setData] = useState<MonitoringStreamPayload | null>(null);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    if (!enabled) return;

    const ws = new WebSocket(monitoringService.getMonitoringWebSocketUrl());
    ws.onopen = () => setConnected(true);
    ws.onclose = () => setConnected(false);
    ws.onmessage = (event) => {
      try {
        setData(JSON.parse(event.data) as MonitoringStreamPayload);
      } catch {
        // Ignore malformed messages
      }
    };

    return () => {
      ws.close();
    };
  }, [enabled]);

  return { data, connected };
}
