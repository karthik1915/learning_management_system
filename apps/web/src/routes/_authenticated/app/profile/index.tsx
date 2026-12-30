import { createFileRoute, useRouteContext } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/app/profile/")({
  component: RouteComponent,
});

function PlaceholderBox({
  title,
  placeholder,
  className = "",
}: {
  title: string;
  placeholder: string;
  className?: string;
}) {
  return (
    <div
      className={`rounded-xl border border-dashed border-border bg-card p-4 ${className}`}
    >
      <h2 className="text-base font-semibold">{title}</h2>
      <p className="mt-2 text-sm text-muted-foreground">{placeholder}</p>
    </div>
  );
}

function RouteComponent() {
  const { me } = Route.useRouteContext();

  return (
    <section className="@container min-h-full w-full bg-muted p-4 text-foreground dark:bg-background">
      <div className="grid grid-cols-1 gap-4 @5xl:grid-cols-12">
        {/* Left Sidebar Column (Profile summary + quick stats + sub-navigation) */}
        <aside className="flex flex-col gap-4 @5xl:col-span-4">
          <PlaceholderBox
            title="Profile Summary"
            placeholder={`Avatar, edit trigger, name (${me.user.name}), email (${me.user.email}), admission no (${me.member.admissionNo}), phone (${me.member.phone}), joined date, and tenant (${me.tenant.name}).`}
          />

          <PlaceholderBox
            title="Quick Summary Badges"
            placeholder="Compact chips/counts for completed courses, enrolled courses, certificates, and study hours (from /me/profile later)."
          />

          <PlaceholderBox
            title="Profile Navigation"
            placeholder="Section links/tabs: Overview, Enrolled Courses, External Trainings, Member Details, Security & Permissions."
          />
        </aside>

        {/* Right Main Column (4 KPI cards + 2 middle charts + bottom courses table) */}
        <div className="flex min-w-0 flex-col gap-4 @5xl:col-span-8">
          {/* Top 4 KPI Cards */}
          <div className="grid grid-cols-1 gap-4 @sm:grid-cols-2 @2xl:grid-cols-4">
            <PlaceholderBox
              title="Enrolled Courses"
              placeholder="Count placeholder (from /me/profile later)"
            />
            <PlaceholderBox
              title="Completed Courses"
              placeholder="Count placeholder (from /me/profile later)"
            />
            <PlaceholderBox
              title="Course Hours"
              placeholder="Total study time placeholder (from /me/profile later)"
            />
            <PlaceholderBox
              title="Certificates Issued"
              placeholder="Certificate count placeholder (from /me/profile later)"
            />
          </div>

          {/* Middle 2 Cards (Overall Progress Donut + Skills/Radar or Permissions) */}
          <div className="grid grid-cols-1 gap-4 @3xl:grid-cols-2">
            <PlaceholderBox
              title="Overall Progress"
              placeholder="Period selector + donut chart & per-course progress breakdown placeholder (/me/profile later)."
            />

            <PlaceholderBox
              title="Skills & Access"
              placeholder={`Skills/radar chart placeholder (/me/profile later) + current role (${me.roles.map((r: any) => r.name).join(", ")}) & permissions count (${me.permissions.length}).`}
            />
          </div>

          {/* Bottom Full-Width Table Section */}
          <PlaceholderBox
            title="Enrolled Courses Table"
            placeholder="Table placeholder with course name, progress bar, status, last accessed timestamp, and view action (/me/profile later)."
          />
        </div>
      </div>
    </section>
  );
}
