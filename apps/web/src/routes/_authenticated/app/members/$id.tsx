import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { memberQueries } from "#/queries/members.ts";

export const Route = createFileRoute("/_authenticated/app/members/$id")({
  component: RouteComponent,
});

function GridPlaceholder({
  title,
  fields,
  description,
  minHeight = "min-h-[180px]",
}: {
  title: string;
  fields?: string;
  description: string;
  minHeight?: string;
}) {
  return (
    <div
      className={`flex flex-col justify-between rounded-xl border border-dashed border-border bg-card p-4 ${minHeight}`}
    >
      <div className="space-y-1">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-lg font-semibold tracking-tight text-foreground">
            {title}
          </p>
          {fields ? (
            <span className="rounded-md bg-muted px-2 py-0.5 font-mono text-sm text-muted-foreground">
              {fields}
            </span>
          ) : null}
        </div>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      <div className="mt-4 rounded-lg bg-muted/50 px-3 py-2 font-mono text-sm text-muted-foreground">
        Slot ready — component pending
      </div>
    </div>
  );
}

function RouteComponent() {
  const { id } = Route.useParams();
  const { data: memberDetails, status } = useQuery(memberQueries.detail(id));

  if (status === "pending") return <div className="p-4">Loading...</div>;
  if (status === "error") return <div className="p-4">Error</div>;

  return (
    <section className="@container min-h-full w-full bg-muted p-4 font-sans text-foreground dark:bg-background">
      {/* ==================================================================== */}
      {/* 1. TOP IDENTITY & ACTION BAR (Full Width)                            */}
      {/* ==================================================================== */}
      <header className="mb-4">
        <GridPlaceholder
          title={`Header & Actions · ${memberDetails.displayName}`}
          fields="displayName · admissionNo · status · roles"
          description={`Breadcrumb (Members / ${memberDetails.displayName}), Status badge (${memberDetails.status}), Admission No (${memberDetails.admissionNo}), and admin actions (Edit Member, Manage Roles, More).`}
          minHeight="min-h-[96px]"
        />
      </header>

      {/* ==================================================================== */}
      {/* 2. MAIN ASYMMETRIC TWO-COLUMN GRID                                   */}
      {/* Left: Profile & Academic Progress (8 cols)                           */}
      {/* Right: Access, Cadence & Audit Rail (4 cols)                         */}
      {/* ==================================================================== */}
      <div className="grid grid-cols-1 gap-4 @5xl:grid-cols-12">
        {/* ---------------- LEFT COLUMN (Main Content Stack) ---------------- */}
        <div className="flex min-w-0 flex-col gap-4 @5xl:col-span-8">
          {/* Slot L1: Active Course Focus */}
          <GridPlaceholder
            title="L1 · Current Course & Progress"
            fields="activeEnrollment (future)"
            description="Key-value summary of active course, current module/lesson, progress %, last accessed lesson, and link to view all enrollments."
            minHeight="min-h-[210px]"
          />

          {/* Slot L2: Member Information (Directly backed by memberDetails) */}
          <GridPlaceholder
            title="L2 · Member Information"
            fields="email · phone · admissionNo · joinedAt · userId · id"
            description={`3×2 icon-stat grid displaying Email (${memberDetails.email}), Phone (${memberDetails.phone}), Admission No (${memberDetails.admissionNo}), Joined Date (${memberDetails.joinedAt}), and Account IDs.`}
            minHeight="min-h-[165px]"
          />

          {/* Slot L3: Course & Assessment History */}
          <GridPlaceholder
            title="L3 · Enrolled Courses & Assessment History"
            fields="enrollments[] · quizScores[] (future)"
            description="Structured table: Course Name, Track, Progress %, Quiz Avg, Time Spent, and Completion Status with empty state."
            minHeight="min-h-[220px]"
          />

          {/* Slot L4: Certificates & Credentials */}
          <GridPlaceholder
            title="L4 · Certificates & Credentials"
            fields="certificates[] (future)"
            description="Structured table: Certificate Title, Credential No., Course, Issued Date, Status badge, and Download action."
            minHeight="min-h-[210px]"
          />
        </div>

        {/* ---------------- RIGHT COLUMN (Context & Audit Rail) --------------- */}
        <div className="flex min-w-0 flex-col gap-4 @5xl:col-span-4">
          {/* Slot R1: Role & Access Scope (Directly backed by memberDetails) */}
          <GridPlaceholder
            title="R1 · Role & Access Scope"
            fields="roles · status · admissionNo"
            description={`Vertical key-value summary of assigned roles (${memberDetails.roles.join(", ")}), account status (${memberDetails.status}), tenant seat permissions, and role badge icon box.`}
            minHeight="min-h-[240px]"
          />

          {/* Slot R2: Study & Attendance Cadence */}
          <GridPlaceholder
            title="R2 · Engagement & Study Summary"
            fields="usageStats (future)"
            description="Key-value rows: Total Study Time, Active Days, Preferred Study Window, and Last Active timestamp."
            minHeight="min-h-[175px]"
          />

          {/* Slot R3: Admin Notes */}
          <GridPlaceholder
            title="R3 · Admin Notes"
            fields="adminNotes (future)"
            description="Internal admin-only remarks for this student/member with quick edit trigger."
            minHeight="min-h-[130px]"
          />

          {/* Slot R4: Recent Activity Timeline */}
          <GridPlaceholder
            title="R4 · Recent Activity"
            fields="activityFeed[] (future)"
            description="Chronological bulleted feed of member actions (enrolled, lesson completed, quiz submitted, signed in) with timestamps."
            minHeight="min-h-[250px]"
          />
        </div>
      </div>
    </section>
  );
}
