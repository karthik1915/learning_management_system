import { lazy, Suspense } from "react";
import { createFileRoute } from "@tanstack/react-router";

const AdminDashboardPage = lazy(() => import("./-pages/admin"));
const StudentDashboardPage = lazy(() => import("./-pages/student"));

export function DashboardLoading() {
  return (
    <div className="space-y-4 rounded-xl border border-border bg-card p-6">
      <div className="h-7 w-48 animate-pulse rounded-md bg-muted" />
      <div className="h-4 w-72 animate-pulse rounded-md bg-muted" />
      <div className="grid gap-4 pt-2 sm:grid-cols-3">
        <div className="h-24 animate-pulse rounded-lg bg-muted" />
        <div className="h-24 animate-pulse rounded-lg bg-muted" />
        <div className="h-24 animate-pulse rounded-lg bg-muted" />
      </div>
    </div>
  );
}

export const Route = createFileRoute("/_authenticated/app/")({
  pendingComponent: DashboardLoading,
  component: RouteComponent,
});

function RouteComponent() {
  const { me } = Route.useRouteContext();

  const isAdmin = me.roles.some(
    (role) => role.code === "ADMIN" || role.code === "OWNER",
  );

  return (
    <section className="w-full p-4">
      <div>
        <Suspense fallback={<DashboardLoading />}>
          {isAdmin ? (
            <AdminDashboardPage me={me} />
          ) : (
            <StudentDashboardPage me={me} />
          )}
        </Suspense>
      </div>
    </section>
  );
}
