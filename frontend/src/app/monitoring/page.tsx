import { PageShell } from "@/components/layout/page-shell";
import { MonitoringConsole } from "@/features/monitoring";

export default function MonitoringPage() {
  return (
    <PageShell size="wide">
      <MonitoringConsole />
    </PageShell>
  );
}
