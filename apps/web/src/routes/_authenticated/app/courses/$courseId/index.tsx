import { useQuery } from "@tanstack/react-query";
import { ChevronLeft, Clock, Edit, GraduationCap, Layers } from "lucide-react";
import { createFileRoute, Link } from "@tanstack/react-router";

import { Badge } from "#/components/ui/badge.tsx";
import { buttonVariants } from "#/components/ui/button.tsx";
import { Skeleton } from "#/components/ui/skeleton.tsx";
import { Empty } from "#/components/ui/empty";

import { courseQueries } from "#/queries/courses.ts";

export const Route = createFileRoute("/_authenticated/app/courses/$courseId/")({
  component: RouteComponent,
});

function CourseDetailSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Skeleton className="h-9 w-36 rounded-lg" />
        <Skeleton className="h-9 w-28 rounded-lg" />
      </div>
      <div className="space-y-3">
        <Skeleton className="h-10 w-3/4 rounded-lg" />
        <Skeleton className="h-5 w-full rounded-lg" />
        <div className="flex gap-2 pt-1">
          <Skeleton className="h-6 w-20 rounded-full" />
          <Skeleton className="h-6 w-24 rounded-full" />
        </div>
      </div>
      <Skeleton className="aspect-video w-full rounded-2xl" />
      <Skeleton className="h-40 w-full rounded-2xl" />
    </div>
  );
}

function RouteComponent() {
  const { courseId } = Route.useParams();
  const { data, status } = useQuery(courseQueries.detail(courseId));

  if (status === "pending") return <CourseDetailSkeleton />;

  if (status === "error") {
    return (
      <div className="rounded-2xl border border-destructive/30 bg-card p-6 text-sm text-destructive">
        Failed to load course details.
      </div>
    );
  }

  const { course, viewer } = data;

  return (
    <section className="min-w-0 space-y-6" id="course-lession-content">
      {/* Top Action Bar */}
      <nav className="flex flex-wrap items-center justify-between gap-3">
        <Link
          className={buttonVariants({ variant: "secondary", size: "sm" })}
          to="/app/courses"
        >
          <ChevronLeft className="mr-1 size-4" />
          Back to Courses
        </Link>

        {viewer.canEdit && (
          <Link
            className={buttonVariants({ variant: "outline", size: "sm" })}
            to="/app/courses/$courseId/edit"
            params={{ courseId }}
          >
            <Edit className="mr-1.5 size-3.5" />
            Edit Course
          </Link>
        )}
      </nav>

      {/* Course Title, Summary & Metadata */}
      <header className="space-y-3.5">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="default">{course.status}</Badge>
          {course.level && (
            <Badge variant="outline" className="gap-1">
              <GraduationCap className="size-3" />
              {course.level}
            </Badge>
          )}
          {course.deliveryMode && (
            <Badge variant="outline" className="gap-1">
              <Layers className="size-3" />
              {course.deliveryMode}
            </Badge>
          )}
          {course.estimatedMinutes != null && (
            <Badge variant="secondary" className="gap-1 font-mono text-xs">
              <Clock className="size-3" />
              {course.estimatedMinutes} min
            </Badge>
          )}
        </div>

        <h1 className="text-2xl font-bold tracking-tight sm:text-4xl">
          {course.title}
        </h1>

        {course.summary && (
          <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            {course.summary}
          </p>
        )}
      </header>

      {/* Hero Thumbnail Frame */}
      <div className="overflow-hidden rounded-2xl border border-border bg-muted/40 shadow-xs">
        {course.thumbnailUrl ? (
          <img
            src={course.thumbnailUrl}
            alt={course.title}
            className="aspect-video w-full object-cover"
          />
        ) : (
          <Empty className="flex aspect-video w-full flex-col items-center justify-center gap-2 text-muted-foreground">
            <BookOpenIcon />
            <span className="text-xs font-medium">No course cover image</span>
          </Empty>
        )}
      </div>

      {/* Course Description Card */}
      {course.description && (
        <section className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-2xs">
          <h2 className="mb-3 text-base font-semibold tracking-tight">
            About This Course
          </h2>
          <div className="whitespace-pre-wrap wrap-break-word text-sm leading-relaxed text-muted-foreground">
            {course.description}
          </div>
        </section>
      )}
    </section>
  );
}

function BookOpenIcon() {
  return <GraduationCap className="size-8 opacity-40" />;
}
