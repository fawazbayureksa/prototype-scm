import { MonitoringConsole } from "@/features/monitoring/components/monitoring-console";

export default function MonitoringPage() {
  return (
    <main className="mx-auto w-full max-w-5xl px-6 py-10 space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Monitoring</h1>
        <p className="text-sm text-neutral-500">
          Real-time AI engine control, MJPEG stream, and WebSocket activity telemetry.
        </p>
      </div>
      <MonitoringConsole />
    </main>
  );
}
