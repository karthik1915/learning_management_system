import { useQuery } from "@tanstack/react-query";
import { Lock } from "lucide-react";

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
import { tenantQueries } from "#/queries/tenant.ts";

function LockedField({ label, value }: { label: string; value: string }) {
  return (
    <div className="space-y-1.5">
      <Label className="flex items-center gap-1.5 text-muted-foreground">
        <Lock className="size-3.5" />
        {label}
      </Label>
      <Input value={value} readOnly disabled className="bg-muted/50" />
    </div>
  );
}

export function GeneralTab() {
  const { data, isPending, isError, refetch } = useQuery(
    tenantQueries.profile(),
  );

  if (isPending) {
    return <div className="h-64 animate-pulse rounded-xl border bg-card" />;
  }

  if (isError || !data) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Couldn&apos;t load profile</CardTitle>
          <CardDescription>Retry to fetch academy details.</CardDescription>
        </CardHeader>
        <CardContent>
          <Button variant="outline" onClick={() => refetch()}>
            Retry
          </Button>
        </CardContent>
      </Card>
    );
  }

  const { tenant, detail } = data;

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Academy Details</CardTitle>
          <CardDescription>Editable workspace profile fields.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="displayName">Display Name</Label>
            <Input id="displayName" defaultValue={detail.displayName} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="websiteUrl">Website</Label>
            <Input id="websiteUrl" defaultValue={detail.websiteUrl ?? ""} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="description">Description</Label>
            <Input id="description" defaultValue={detail.description ?? ""} />
          </div>
          <div className="flex justify-end pt-2">
            <Button type="button" disabled>
              Save changes
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Locked Identity</CardTitle>
          <CardDescription>
            Managed at onboarding or via support verification.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <LockedField label="Slug" value={tenant.slug} />
          <LockedField label="Status" value={tenant.status} />
          <LockedField label="Legal Name" value={detail.legalName ?? ""} />
          <LockedField
            label="Institute Type"
            value={detail.instituteType ?? ""}
          />
          <LockedField label="Timezone" value={tenant.timezone} />
          <LockedField label="Locale" value={tenant.locale} />
        </CardContent>
      </Card>
    </div>
  );
}
