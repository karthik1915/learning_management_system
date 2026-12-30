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
import { tenantQueries } from "#/queries/tenant.ts";

export function ContactsTab() {
  const {
    data: contacts = [],
    isPending,
    isError,
    refetch,
  } = useQuery(tenantQueries.contacts());

  if (isPending) {
    return <div className="h-44 animate-pulse rounded-xl border bg-card" />;
  }

  if (isError) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Couldn&apos;t load contacts</CardTitle>
        </CardHeader>
        <CardContent>
          <Button variant="outline" onClick={() => refetch()}>
            Retry
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {contacts.map((c) => (
        <Card key={c.id}>
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle className="text-base">{c.fullName}</CardTitle>
              <CardDescription>{c.email}</CardDescription>
            </div>
            <Badge variant={c.isPrimary ? "default" : "outline"}>
              {c.contactType}
            </Badge>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-muted-foreground">
            <p>Phone: {c.phone ?? "—"}</p>
            <p>WhatsApp: {c.whatsapp ?? "—"}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
