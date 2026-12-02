import Link from "next/link";
import { Activity, BarChart3, Camera, FileText, LayoutDashboard } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { OverviewSummaryPlaceholder } from "@/features/overview/components/overview-summary-placeholder";

const MODULES = [
  { name: "Overview", href: "/", icon: LayoutDashboard, status: "Foundation ready" },
  { name: "Monitoring", href: "/monitoring", icon: Activity, status: "Live stream & events" },
  { name: "Analytics", href: "/analytics", icon: BarChart3, status: "Activity summaries" },
  { name: "Reports", href: "/reports", icon: FileText, status: "Event history" },
  { name: "Cameras", href: "/cameras", icon: Camera, status: "Camera registry" },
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
        {MODULES.map(({ name, href, icon: Icon, status }) => (
          <Link key={name} href={href} className="block group">
            <Card className="h-full transition-colors group-hover:border-neutral-400 dark:group-hover:border-neutral-600">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{name}</CardTitle>
                <Icon className="h-4 w-4 text-neutral-500 group-hover:text-neutral-900 dark:group-hover:text-neutral-100" />
              </CardHeader>
              <CardContent>
                <p className="text-xs text-neutral-500">{status}</p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </section>
    </main>
  );
}
