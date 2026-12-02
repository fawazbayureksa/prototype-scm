import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function OverviewSummaryPlaceholder() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Overview Feature</CardTitle>
      </CardHeader>
      <CardContent className="text-sm text-neutral-500">
        Feature module scaffold ready for classroom summary widgets.
      </CardContent>
    </Card>
  );
}
