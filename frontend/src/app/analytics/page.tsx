import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function AnalyticsPage() {
  return (
    <main className="mx-auto w-full max-w-5xl px-6 py-10 space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">Analytics</h1>
      <Card>
        <CardHeader>
          <CardTitle>Classroom Activity Analytics</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-neutral-500">
          Scaffold ready for Recharts visualizations backed by <code>/api/v1/monitoring/statistics</code>.
        </CardContent>
      </Card>
    </main>
  );
}
