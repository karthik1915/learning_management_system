import { createFileRoute } from "@tanstack/react-router";

import InviteMembers from "#/routes/_authenticated/app/members/-components/invite-members-dialog";

import { ImportMembersExcelButton } from "#/routes/_authenticated/app/members/-components/invite-members-excel-sheet";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "#/components/ui/card.tsx";
import { useQuery } from "@tanstack/react-query";
import { members } from "#/queries/members/index";
import { MemberInvitesTable } from "#/components/dashboard/data-table/member-invites";
import { InvitesListSummary } from "@lms/contracts";

export const Route = createFileRoute("/_authenticated/app/members/invites")({
  component: RouteComponent,
});

function RouteComponent() {
  const { data, status } = useQuery(
    members.invites.list({ page: 1, limit: 20 }),
  );

  console.log(data);

  if (status === "pending") return <p>loading</p>;
  if (status === "error") return <p>error</p>;

  const inviteStats = buildInviteStats(data.summary);

  return (
    <section className="@container min-h-full w-full p-4 font-sans text-foreground h-full">
      {/* Header + Primary Invite Triggers (Modal / Sheet triggers keep the table high above the fold) */}
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl tracking-tight">Invite Members</h1>
          <p className="text-sm text-muted-foreground">
            Manage workspace invitations, bulk Excel imports, and onboarding
            status
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <InviteMembers />
        </div>
      </header>

      {/* Compact Top Stats Row */}
      <div className="mt-4 grid grid-cols-1 gap-4 @xl:grid-cols-2 @4xl:grid-cols-4">
        {inviteStats.map((stat) => (
          <Card key={stat.label}>
            <CardHeader>{stat.label}</CardHeader>
            <CardContent className="mt-1 text-2xl font-semibold tracking-tight tabular-nums">
              {stat.value}
            </CardContent>
            <CardFooter className="mt-1 text-sm ">{stat.hint}</CardFooter>
          </Card>
        ))}
      </div>

      {/* Primary DataTable Section (Cardless, immediately visible above the fold) */}
      <div className="mt-4 space-y-4">
        {/* Table Toolbar: Search on left, Filters + Import/Export on right */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex h-10 w-full max-w-sm items-center rounded-lg border border-dashed border-border bg-card px-3 text-sm text-muted-foreground">
            Search slot (email, admission no...)
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="flex h-10 items-center rounded-lg border border-dashed border-border bg-card px-4 text-sm font-medium text-muted-foreground">
              Filters slot
            </div>
            <ImportMembersExcelButton />
            <div className="flex h-10 items-center rounded-lg border border-dashed border-border bg-card px-4 text-sm font-medium text-muted-foreground">
              Export slot
            </div>
          </div>
        </div>

        {/* Dummy 10-Row Invitations Table */}
        <MemberInvitesTable />
      </div>
    </section>
  );
}

function buildInviteStats(summary: InvitesListSummary) {
  return [
    {
      label: "Total Sent",
      value: summary.total,
      hint: "All workspace invitations",
    },
    {
      label: "Pending",
      value: summary.pending,
      hint: "Awaiting member acceptance",
    },
    {
      label: "Accepted",
      value: summary.accepted,
      hint: "Joined active workspace",
    },
    {
      label: "Expired / Revoked",
      value: summary.expired + summary.revoked,
      hint: "Requires resend or cleanup",
    },
  ];
}
