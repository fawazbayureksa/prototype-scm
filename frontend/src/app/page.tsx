import { PageShell } from "@/components/layout/page-shell";
import { Badge } from "@/components/ui/badge";
import { OverviewDashboard } from "@/features/overview";

export default function HomePage() {
  return (
    <PageShell
      title="AI Classroom Monitoring"
      description="Real-time classroom activity monitoring dashboard"
      actions={<Badge>Monorepo v0.1.0</Badge>}
    >
      <OverviewDashboard />
    </PageShell>
  );
}
