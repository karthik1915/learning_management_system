import { createFileRoute } from "@tanstack/react-router";

import { CourseAnalytics } from "#/components/dashboard/blocks/AnalyticsOverviewCard.tsx";

export const Route = createFileRoute("/_authenticated/app/courses/analytics")({
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <div>
      <CourseAnalytics />
    </div>
  );
}
