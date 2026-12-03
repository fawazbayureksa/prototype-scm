import { PageShell } from "@/components/layout/page-shell";
import { ReportsDashboard } from "@/features/reports";

export default function ReportsPage() {
  return (
    <PageShell
      title="Reports"
      description="5-minute and 10-minute summary reports and event exports."
    >
      <ReportsDashboard />
    </PageShell>
  );
}
