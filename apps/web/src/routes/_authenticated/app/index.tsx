import { createFileRoute } from '@tanstack/react-router'

import {
  AdminDashboardOverview,
  type MePayload,
} from '#/components/dashboard/pages/admin-overview'
import { Badge } from '#/components/ui/badge.tsx'

export const Route = createFileRoute('/_authenticated/app/')({
  component: RouteComponent,
})

function RouteComponent() {
  const { me } = Route.useRouteContext() as { me: MePayload }

  const isAdmin = me.roles.some(
    (role) => role.code === 'ADMIN' || role.code === 'OWNER',
  )

  return (
    <section className="w-full p-4">
      <div className="mx-auto w-full max-w-7xl">
        {isAdmin ? (
          <AdminDashboardOverview me={me} />
        ) : (
          <div className="space-y-2 rounded-xl border border-border bg-card p-4">
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold tracking-tight">
                Hi {me.user.name}
              </h1>
              <Badge variant="outline">{me.tenant.name}</Badge>
            </div>
            <p className="text-muted-foreground">
              Role-specific overview for your account can be added here.
            </p>
          </div>
        )}
      </div>
    </section>
  )
}
