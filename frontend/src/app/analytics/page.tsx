import { PageShell } from "@/components/layout/page-shell";
import { AnalyticsDashboard } from "@/features/analytics";

export default function AnalyticsPage() {
  return (
    <PageShell
      title="Analytics"
      description="Classroom activity distribution and engagement summaries."
    >
      <AnalyticsDashboard />
    </PageShell>
  );
}
