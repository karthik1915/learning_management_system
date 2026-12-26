import type { ColumnDef } from "@tanstack/react-table";
import type { InviteListItem } from "@lms/contracts";
import type { features } from "../data-table-features";
import { StatusBadge } from "#/components/ui/status-badge";

function formatDate(value: string | Date | null | undefined): string {
  if (!value) return "-";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "-";

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

export const memberInvitesColumn: Array<
  ColumnDef<typeof features, InviteListItem>
> = [
  {
    accessorKey: "email",
    header: "Email",
    cell: ({ row }) => (
      <div className="text-muted-foreground">{row.original.email}</div>
    ),
  },
  {
    accessorKey: "roleCode",
    header: "Role",
    cell: ({ row }) => <p>{row.original.roleCode ?? "Member"}</p>,
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => {
      const status = row.original.status;
      return <StatusBadge status={status} />;
    },
  },
  {
    accessorKey: "expiresAt",
    header: "Expires",
    cell: ({ row }) => (
      <span className="tabular-nums text-muted-foreground">
        {formatDate(row.original.expiresAt)}
      </span>
    ),
  },
  {
    accessorKey: "acceptedAt",
    header: "Accepted",
    cell: ({ row }) => (
      <span className="tabular-nums text-muted-foreground">
        {formatDate(row.original.acceptedAt)}
      </span>
    ),
  },
  {
    accessorKey: "createdAt",
    header: "Invited",
    cell: ({ row }) => (
      <span className="tabular-nums text-muted-foreground">
        {formatDate(row.original.createdAt)}
      </span>
    ),
  },
  {
    accessorKey: "invitedBy",
    header: "Invited By",
    cell: ({ row }) => (
      <span className="text-muted-foreground">
        {row.original.invitedBy ?? "—"}
      </span>
    ),
  },
];
