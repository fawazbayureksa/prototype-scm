import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function ReportsPage() {
  return (
    <main className="mx-auto w-full max-w-5xl px-6 py-10 space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">Reports</h1>
      <Card>
        <CardHeader>
          <CardTitle>Activity Reports</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-neutral-500">
          Scaffold ready for 5-minute and 10-minute summary reports and event exports from <code>/api/v1/monitoring/events</code>.
        </CardContent>
      </Card>
    </main>
  );
}
