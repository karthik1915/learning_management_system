import { useQuery } from "@tanstack/react-query";

import { Button } from "#/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "#/components/ui/card";
import { Input } from "#/components/ui/input";
import { Label } from "#/components/ui/label";
import { Switch } from "#/components/ui/switch";
import { tenantQueries } from "#/queries/tenant.ts";

export function BrandingTab() {
  const { data, isPending, isError, refetch } = useQuery(
    tenantQueries.profile(),
  );

  if (isPending) {
    return <div className="h-56 animate-pulse rounded-xl border bg-card" />;
  }

  if (isError || !data) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Couldn&apos;t load branding</CardTitle>
        </CardHeader>
        <CardContent>
          <Button variant="outline" onClick={() => refetch()}>
            Retry
          </Button>
        </CardContent>
      </Card>
    );
  }

  const { branding } = data;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Brand &amp; Theme</CardTitle>
        <CardDescription>
          Colors and footer attribution for learner-facing views.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="primaryColor">Primary Color</Label>
          <Input id="primaryColor" defaultValue={branding.primaryColor ?? ""} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="secondaryColor">Secondary Color</Label>
          <Input
            id="secondaryColor"
            defaultValue={branding.secondaryColor ?? ""}
          />
        </div>
        <div className="flex items-center justify-between rounded-lg border p-3 sm:col-span-2">
          <div>
            <p className="text-sm font-medium">Show powered-by badge</p>
            <p className="text-xs text-muted-foreground">
              Display platform attribution in footer.
            </p>
          </div>
          <Switch defaultChecked={branding.showPoweredBy} />
        </div>
        <div className="flex justify-end pt-2 sm:col-span-2">
          <Button type="button" disabled>
            Save branding
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
