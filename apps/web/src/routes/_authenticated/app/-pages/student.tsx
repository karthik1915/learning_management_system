import { useQuery } from "@tanstack/react-query";
import { BookOpen, CheckCircle2, Clock, Flame, TrendingUp } from "lucide-react";

import type { MePayload } from "#/components/dashboard/pages/admin-overview";
import { Badge } from "#/components/ui/badge.tsx";
import { Button } from "#/components/ui/button.tsx";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "#/components/ui/card.tsx";
import { analytics } from "#/queries/analytics";
import GitHubActivity from "#/components/dashboard/blocks/activity-kpi-card";

export interface StudentDashboardPageProps {
  me: MePayload;
}

// 14 weeks x 7 days placeholder matrix for GitHub-style activity grid
const CONTRIBUTION_CELLS = Array.from({ length: 14 * 7 }, (_, i) => {
  const level = (i * 7) % 5;
  if (level === 0) return "bg-muted/70";
  if (level === 1) return "bg-chart-2/25";
  if (level === 2) return "bg-chart-2/50";
  if (level === 3) return "bg-chart-2/75";
  return "bg-chart-2";
});

function formatStudyTime(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hours === 0) return `${mins}m`;
  if (mins === 0) return `${hours}h`;
  return `${hours}h ${mins}m`;
}

export default function StudentDashboardPage({
  me,
}: StudentDashboardPageProps) {
  const { data, isPending, isError, refetch } = useQuery(
    analytics.dashboard.studentOverview(),
  );

  if (isPending) {
    return (
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div
            key={i}
            className="h-80 animate-pulse rounded-xl border border-border bg-card"
          />
        ))}
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="flex flex-col items-start justify-between gap-4 rounded-xl border border-border bg-card p-6 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <h2 className="text-lg font-semibold">
            Couldn&apos;t load your dashboard
          </h2>
          <p className="text-sm text-muted-foreground">
            There was a problem fetching your courses and progress summary.
          </p>
        </div>
        <Button type="button" variant="outline" onClick={() => refetch()}>
          Retry
        </Button>
      </div>
    );
  }

  const { summary } = data;
  const studyTimeLabel = formatStudyTime(summary.studyMinutesLast7Days);

  const courseContributions = data.courses.slice(0, 3).map((course) => ({
    name: course.title,
    count: course.completedLessons,
  }));

  return (
    <section
      aria-label="Student overview"
      className="grid grid-cols-1 gap-4 text-sm lg:grid-cols-3"
    >
      {/* Col 1: Greeting + Subtitle + 2x2 KPI Grid */}
      <div className="flex flex-col justify-between gap-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <h1 className="text-4xl font-semibold tracking-tight">
              Hello {me.user.name}
            </h1>
            <p className="text-sm text-muted-foreground">
              Track active courses, completion, and study momentum in{" "}
              {me.tenant.name}.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Card className="border-border bg-card py-4 shadow-none">
            <CardContent className="flex items-start justify-between gap-3 px-4">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Enrolled</p>
                <p className="text-3xl font-semibold tracking-tight tabular-nums">
                  {summary.enrolledCourses}
                </p>
                <p className="text-sm text-muted-foreground">Active courses</p>
              </div>
              <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-chart-1/15 text-chart-1 ring-1 ring-inset ring-chart-1/30">
                <BookOpen className="size-5" strokeWidth={1.75} />
              </div>
            </CardContent>
          </Card>

          <Card className="border-border bg-card py-4 shadow-none">
            <CardContent className="flex items-start justify-between gap-3 px-4">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Completed</p>
                <p className="text-3xl font-semibold tracking-tight tabular-nums">
                  {summary.completedCourses}
                </p>
                <p className="text-sm text-muted-foreground">Finished term</p>
              </div>
              <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-chart-2/15 text-chart-2 ring-1 ring-inset ring-chart-2/30">
                <CheckCircle2 className="size-5" strokeWidth={1.75} />
              </div>
            </CardContent>
          </Card>

          <Card className="border-border bg-card py-4 shadow-none">
            <CardContent className="flex items-start justify-between gap-3 px-4">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Avg. Progress</p>
                <p className="text-3xl font-semibold tracking-tight tabular-nums">
                  {summary.averageProgressPercent}%
                </p>
                <p className="text-sm text-muted-foreground">Across lessons</p>
              </div>
              <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/15 text-primary ring-1 ring-inset ring-primary/30">
                <TrendingUp className="size-5" strokeWidth={1.75} />
              </div>
            </CardContent>
          </Card>

          <Card className="border-border bg-card py-4 shadow-none">
            <CardContent className="flex items-start justify-between gap-3 px-4">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Study (7d)</p>
                <p className="text-3xl font-semibold tracking-tight tabular-nums">
                  {studyTimeLabel}
                </p>
                <p className="text-sm text-muted-foreground">Recent focus</p>
              </div>
              <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-chart-3/15 text-chart-3 ring-1 ring-inset ring-chart-3/30">
                <Clock className="size-5" strokeWidth={1.75} />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Col 2: Activity (GitHub-style placeholder) */}
      <GitHubActivity
        contributions={courseContributions[0]}
        repos={courseContributions}
        label="Top courses by lessons:"
        accent="hsl(var(--chart-2))"
        cellSize={11}
        months={4}
        showMonths
        className="h-full w-full! rounded-xl border border-border bg-card shadow-none dark:bg-card"
      />

      {/* Col 3: Progress Chart placeholder */}
      <Card className="flex flex-col justify-between border-border bg-card shadow-none">
        <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
          <div>
            <CardTitle className="text-base font-semibold">
              Progress Breakdown
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              Donut / pie chart slot
            </p>
          </div>
          <Badge variant="outline" className="tabular-nums">
            {summary.averageProgressPercent}%
          </Badge>
        </CardHeader>
        <CardContent className="flex flex-1 items-center justify-center py-6">
          <div className="flex size-44 items-center justify-center rounded-full border-14 border-dashed border-muted-foreground/30 bg-muted/20 text-center">
            <div className="space-y-0.5">
              <p className="text-2xl font-semibold tabular-nums">
                {summary.averageProgressPercent}%
              </p>
              <p className="text-sm text-muted-foreground">Chart slot</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
