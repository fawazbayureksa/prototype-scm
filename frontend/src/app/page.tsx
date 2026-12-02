import { Activity, BarChart3, Camera, FileText, LayoutDashboard } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { OverviewSummaryPlaceholder } from "@/features/overview/components/overview-summary-placeholder";

const MODULES = [
  { name: "Overview", icon: LayoutDashboard, status: "Foundation ready" },
  { name: "Monitoring", icon: Activity, status: "Foundation ready" },
  { name: "Analytics", icon: BarChart3, status: "Foundation ready" },
  { name: "Reports", icon: FileText, status: "Foundation ready" },
  { name: "Cameras", icon: Camera, status: "Foundation ready" },
] as const;

export default function HomePage() {
  return (
    <main className="mx-auto w-full max-w-5xl px-6 py-10 space-y-8">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            AI Classroom Monitoring
          </h1>
          <p className="text-sm text-neutral-500">
            Frontend foundation (Next.js App Router, Tailwind CSS, shadcn/ui, TanStack Query, Recharts)
          </p>
        </div>
        <Badge>Monorepo v0.1.0</Badge>
      </header>

      <OverviewSummaryPlaceholder />

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {MODULES.map(({ name, icon: Icon, status }) => (
          <Card key={name}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{name}</CardTitle>
              <Icon className="h-4 w-4 text-neutral-500" />
            </CardHeader>
            <CardContent>
              <p className="text-xs text-neutral-500">{status}</p>
            </CardContent>
          </Card>
        ))}
      </section>
    </main>
  );
}
