import { useQuery } from "@tanstack/react-query";
import {
  BookOpen,
  GraduationCap,
  TrendingUp,
  Users,
  type LucideIcon,
} from "lucide-react";

import type { MePayload } from "#/components/dashboard/pages/admin-overview";
import { Button, buttonVariants } from "#/components/ui/button";
import { Card, CardContent } from "#/components/ui/card";
import { analytics } from "#/queries/analytics";
import { Link } from "@tanstack/react-router";

export interface AdminDashboardPageProps {
  me: MePayload;
}

interface KpiCardProps {
  label: string;
  value: number | string;
  caption: string;
  icon: LucideIcon;
  toneClassName: string;
}

function AdminKpiCard({
  label,
  value,
  caption,
  icon: Icon,
  toneClassName,
}: KpiCardProps) {
  return (
    <Card className="border-border bg-card py-4 shadow-none">
      <CardContent className="flex items-start justify-between gap-3 px-4">
        <div className="min-w-0 space-y-1">
          <p className="text-sm font-medium text-muted-foreground">{label}</p>
          <p className="text-3xl font-semibold tracking-tight tabular-nums">
            {value}
          </p>
          <p className="truncate text-sm text-muted-foreground">{caption}</p>
        </div>

        {/* Duo-tone tile: swap Icon for your Keyline duo-tone SVG/component */}
        <div
          className={`flex size-10 shrink-0 items-center justify-center rounded-lg ring-1 ring-inset ${toneClassName}`}
        >
          <Icon className="size-5" strokeWidth={1.75} />
        </div>
      </CardContent>
    </Card>
  );
}

export default function AdminDashboardPage({ me }: AdminDashboardPageProps) {
  const { data, isPending, isError, refetch } = useQuery(
    analytics.dashboard.adminOverview(),
  );

  if (isPending) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="h-28 animate-pulse rounded-xl border border-border bg-card"
          />
        ))}
      </div>
    );
  }

  if (isError || !data || data.role !== "ADMIN") {
    return (
      <div className="flex flex-col items-start justify-between gap-4 rounded-xl border border-border bg-card p-6 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <h2 className="text-lg font-semibold">
            Couldn&apos;t load academy metrics
          </h2>
          <p className="text-sm text-muted-foreground">
            There was a problem fetching {me.tenant.name}&apos;s dashboard
            summary.
          </p>
        </div>
        <Button type="button" variant="outline" onClick={() => refetch()}>
          Retry
        </Button>
      </div>
    );
  }

  const { summary } = data;

  return (
    <div className="flex flex-col gap-4">
      <header
        id="members-header"
        className="flex flex-wrap items-center justify-between gap-4"
      >
        <div>
          <h1 className="text-3xl tracking-tight">Hello {me.user.name}</h1>
          <p className="text-sm text-muted-foreground">
            Track active members, published courses, and enrollments across{" "}
            {me.tenant.name}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            className={buttonVariants({ variant: "outline" })}
            to="/app/members/invites"
          >
            <BookOpen className="size-4" aria-hidden />
            Manage Invites
          </Link>

          <Button variant="outline">Export Members</Button>
        </div>
      </header>
      <section
        aria-label="Academy key metrics"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <AdminKpiCard
          label="Total members"
          value={summary.totalMembers}
          caption="Active in workspace"
          icon={Users}
          toneClassName="bg-chart-1/15 text-chart-1 ring-chart-1/30"
        />

        <AdminKpiCard
          label="Active courses"
          value={summary.activeCourses}
          caption="Published & available"
          icon={BookOpen}
          toneClassName="bg-chart-2/15 text-chart-2 ring-chart-2/30"
        />

        <AdminKpiCard
          label="Active enrollments"
          value={summary.activeEnrollments}
          caption="Learners in progress"
          icon={GraduationCap}
          toneClassName="bg-primary/15 text-primary ring-primary/30"
        />

        <AdminKpiCard
          label="Completion rate"
          value="—"
          caption="Coming next"
          icon={TrendingUp}
          toneClassName="bg-muted text-muted-foreground ring-border"
        />
      </section>
    </div>
  );
}
