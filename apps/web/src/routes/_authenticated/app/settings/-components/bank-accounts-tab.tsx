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

export function BankAccountsTab() {
  const {
    data: bankAccounts = [],
    isPending,
    isError,
    refetch,
  } = useQuery(tenantQueries.bankAccounts());

  if (isPending) {
    return <div className="h-44 animate-pulse rounded-xl border bg-card" />;
  }

  if (isError) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Couldn&apos;t load bank accounts</CardTitle>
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
      {bankAccounts.map((acct) => (
        <Card key={acct.id}>
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle className="text-base">{acct.bankName}</CardTitle>
              <CardDescription>
                {acct.accountType} •••• {acct.accountLast4}
              </CardDescription>
            </div>
            <Badge variant="outline">{acct.verificationStatus}</Badge>
          </CardHeader>
          <CardContent className="space-y-1 text-sm text-muted-foreground">
            <p>Holder: {acct.accountHolderName}</p>
            <p>
              Branch: {acct.branchName ?? "—"} · IFSC: {acct.ifsc ?? "—"}
            </p>
            <p>UPI: {acct.upiId ?? "—"}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
