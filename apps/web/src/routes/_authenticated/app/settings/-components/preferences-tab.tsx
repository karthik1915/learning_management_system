import { useQuery } from "@tanstack/react-query";

import { Badge } from "#/components/ui/badge";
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

export function PreferencesTab() {
  const {
    data: settings = [],
    isPending,
    isError,
    refetch,
  } = useQuery(tenantQueries.settings());

  if (isPending) {
    return <div className="h-56 animate-pulse rounded-xl border bg-card" />;
  }

  if (isError) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Couldn&apos;t load settings</CardTitle>
        </CardHeader>
        <CardContent>
          <Button variant="outline" onClick={() => refetch()}>
            Retry
          </Button>
        </CardContent>
      </Card>
    );
  }

  const emailEnabled = Boolean(
    settings.find(
      (s) => s.namespace === "notifications" && s.key === "email_enabled",
    )?.value,
  );
  const defaultLang = String(
    settings.find(
      (s) => s.namespace === "learning" && s.key === "default_language",
    )?.value ?? "en",
  );
  const allowedLangs =
    (settings.find(
      (s) => s.namespace === "coding" && s.key === "allowed_languages",
    )?.value as string[] | undefined) ?? [];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Learning &amp; Coding Settings</CardTitle>
        <CardDescription>
          Namespaced key/value overrides for this tenant.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between rounded-lg border p-3">
          <div>
            <p className="text-sm font-medium">Email notifications</p>
            <p className="text-xs text-muted-foreground">
              notifications.email_enabled
            </p>
          </div>
          <Switch defaultChecked={emailEnabled} />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="defaultLang">Default learning language</Label>
          <Input id="defaultLang" defaultValue={defaultLang} />
        </div>

        <div className="space-y-1.5">
          <Label>Allowed coding languages</Label>
          <div className="flex flex-wrap gap-2">
            {allowedLangs.map((lang) => (
              <Badge key={lang} variant="secondary">
                {lang}
              </Badge>
            ))}
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <Button type="button" disabled>
            Save preferences
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
