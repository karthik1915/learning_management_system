import { createFileRoute } from '@tanstack/react-router'

import InviteMembers from '#/components/dashboard/dialogs/invite-members.tsx'
import { StatusBadge } from '#/components/ui/status-badge.tsx'
import { ImportMembersExcelButton } from '#/components/dashboard/members/invite-members-excel-button.tsx'

export const Route = createFileRoute('/_authenticated/app/members/invites')({
  component: RouteComponent,
})

type InviteStatus = 'PENDING' | 'ACCEPTED' | 'EXPIRED' | 'REVOKED'
type MemberRole = 'STUDENT' | 'INSTRUCTOR' | 'ADMIN'

type DummyInviteRow = {
  id: string
  email: string
  role: MemberRole
  admissionNo: string
  status: InviteStatus
  invitedBy: string
  sentAt: string
  expiresAt: string
}

const DUMMY_INVITES: DummyInviteRow[] = [
  {
    id: 'inv-01',
    email: 'kavya.nair@aahrbitx-academy.test',
    role: 'STUDENT',
    admissionNo: 'AC-014',
    status: 'PENDING',
    invitedBy: 'Admin User',
    sentAt: '2026-12-04',
    expiresAt: '2026-12-11',
  },
  {
    id: 'inv-02',
    email: 'rohan.desai@aahrbitx-academy.test',
    role: 'STUDENT',
    admissionNo: 'AC-015',
    status: 'ACCEPTED',
    invitedBy: 'Admin User',
    sentAt: '2026-12-02',
    expiresAt: '2026-12-09',
  },
  {
    id: 'inv-03',
    email: 'meera.iyer@aahrbitx-academy.test',
    role: 'INSTRUCTOR',
    admissionNo: 'ST-006',
    status: 'PENDING',
    invitedBy: 'Owner Account',
    sentAt: '2026-12-03',
    expiresAt: '2026-12-10',
  },
  {
    id: 'inv-04',
    email: 'vikram.sharma@aahrbitx-academy.test',
    role: 'STUDENT',
    admissionNo: 'AC-016',
    status: 'EXPIRED',
    invitedBy: 'Admin User',
    sentAt: '2026-11-18',
    expiresAt: '2026-11-25',
  },
  {
    id: 'inv-05',
    email: 'ananya.menon@aahrbitx-academy.test',
    role: 'STUDENT',
    admissionNo: 'AC-017',
    status: 'ACCEPTED',
    invitedBy: 'Admin User',
    sentAt: '2026-11-29',
    expiresAt: '2026-12-06',
  },
  {
    id: 'inv-06',
    email: 'siddharth.rao@aahrbitx-academy.test',
    role: 'ADMIN',
    admissionNo: 'ST-007',
    status: 'PENDING',
    invitedBy: 'Owner Account',
    sentAt: '2026-12-05',
    expiresAt: '2026-12-12',
  },
  {
    id: 'inv-07',
    email: 'divya.krishnan@aahrbitx-academy.test',
    role: 'STUDENT',
    admissionNo: 'AC-018',
    status: 'REVOKED',
    invitedBy: 'Admin User',
    sentAt: '2026-11-27',
    expiresAt: '2026-12-04',
  },
  {
    id: 'inv-08',
    email: 'harish.verma@aahrbitx-academy.test',
    role: 'STUDENT',
    admissionNo: 'AC-019',
    status: 'PENDING',
    invitedBy: 'Admin User',
    sentAt: '2026-12-04',
    expiresAt: '2026-12-11',
  },
  {
    id: 'inv-09',
    email: 'sneha.kulkarni@aahrbitx-academy.test',
    role: 'INSTRUCTOR',
    admissionNo: 'ST-008',
    status: 'ACCEPTED',
    invitedBy: 'Owner Account',
    sentAt: '2026-11-30',
    expiresAt: '2026-12-07',
  },
  {
    id: 'inv-10',
    email: 'aditya.nair@aahrbitx-academy.test',
    role: 'STUDENT',
    admissionNo: 'AC-020',
    status: 'PENDING',
    invitedBy: 'Admin User',
    sentAt: '2026-12-05',
    expiresAt: '2026-12-12',
  },
]

const STATUS_STYLE: Record<InviteStatus, string> = {
  PENDING:
    'bg-amber-500/10 text-amber-700 border-amber-500/20 dark:text-amber-400',
  ACCEPTED:
    'bg-emerald-500/10 text-emerald-700 border-emerald-500/20 dark:text-emerald-400',
  EXPIRED: 'bg-muted text-muted-foreground border-border',
  REVOKED: 'bg-rose-500/10 text-rose-700 border-rose-500/20 dark:text-rose-400',
}

const INVITE_STATS = [
  { label: 'Total Sent', value: '10', hint: 'All workspace invitations' },
  { label: 'Pending', value: '5', hint: 'Awaiting member acceptance' },
  { label: 'Accepted', value: '3', hint: 'Joined active workspace' },
  {
    label: 'Expired / Revoked',
    value: '2',
    hint: 'Requires resend or cleanup',
  },
]

function RouteComponent() {
  return (
    <section className="@container min-h-full w-full p-4 font-sans text-foreground h-full bg-muted">
      {/* Header + Primary Invite Triggers (Modal / Sheet triggers keep the table high above the fold) */}
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Invite Members
          </h1>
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
        {INVITE_STATS.map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl border border-border bg-card p-4"
          >
            <p className="text-sm font-medium text-muted-foreground">
              {stat.label}
            </p>
            <p className="mt-1 text-2xl font-semibold tracking-tight tabular-nums">
              {stat.value}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">{stat.hint}</p>
          </div>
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
        <div className="overflow-x-auto rounded-xl border border-border bg-card">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="border-b border-border bg-muted/60 text-sm font-medium text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Admission No</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Invited By</th>
                <th className="px-4 py-3">Sent</th>
                <th className="px-4 py-3">Expires</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {DUMMY_INVITES.map((row) => (
                <tr
                  key={row.id}
                  className="transition-colors hover:bg-muted/40"
                >
                  <td className="px-4 py-3 font-medium">{row.email}</td>
                  <td className="px-4 py-3">
                    <span className="rounded-md bg-muted px-2.5 py-1 text-sm font-medium">
                      {row.role}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-mono text-sm text-muted-foreground">
                    {row.admissionNo}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={row.status} />
                  </td>
                  <td className="px-4 py-3 text-sm text-muted-foreground">
                    {row.invitedBy}
                  </td>
                  <td className="px-4 py-3 text-sm tabular-nums text-muted-foreground">
                    {row.sentAt}
                  </td>
                  <td className="px-4 py-3 text-sm tabular-nums text-muted-foreground">
                    {row.expiresAt}
                  </td>
                  <td className="px-4 py-3 text-right text-sm font-medium text-muted-foreground">
                    Resend · Revoke
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  )
}
