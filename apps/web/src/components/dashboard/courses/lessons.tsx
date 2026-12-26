import React from "react";
import { useQuery } from "@tanstack/react-query";
import { Link, useParams } from "@tanstack/react-router";
import { BookOpen, CheckCircle2, Clock } from "lucide-react";

import { courseQueries } from "#/queries/courses.ts";
import { cn } from "#/lib/utils";
import { Skeleton } from "#/components/ui/skeleton.tsx";

interface CourseLessonsListProps {}

export const CourseLessonsListSkeleton: React.FC = () => {
  return (
    <aside
      aria-busy="true"
      aria-label="Loading lessons"
      className="min-w-0 rounded-2xl border border-border bg-card p-5 lg:sticky lg:top-6"
    >
      <div className="mb-4 flex items-center justify-between">
        <Skeleton className="h-5 w-32" />
        <Skeleton className="h-4 w-12" />
      </div>
      <Skeleton className="mb-5 h-2 w-full rounded-full" />

      <ol className="space-y-2.5">
        {Array.from({ length: 5 }).map((_, idx) => (
          <Skeleton key={idx} className="h-16 w-full rounded-xl" />
        ))}
      </ol>
    </aside>
  );
};

const CourseLessonsList: React.FC<CourseLessonsListProps> = () => {
  const { courseId, lessonId: activeLessonId } = useParams({
    strict: false,
  }) as {
    courseId?: string;
    lessonId?: string;
  };

  const { data, status } = useQuery({
    ...courseQueries.lessons(courseId ?? ""),
    enabled: Boolean(courseId),
  });

  if (!courseId || status === "pending") {
    return <CourseLessonsListSkeleton />;
  }

  if (status === "error" || !data) {
    return (
      <aside className="min-w-0 rounded-2xl border border-destructive/30 bg-card p-5 lg:sticky lg:top-0">
        <p className="text-sm font-medium text-destructive">
          Unable to load course syllabus.
        </p>
      </aside>
    );
  }

  const lessons = data.lessons;
  const completedCount = lessons.filter(
    (item) =>
      item.progress?.status === "COMPLETED" ||
      item.progress?.progressPercent === 100,
  ).length;
  const overallPercent =
    lessons.length > 0
      ? Math.round((completedCount / lessons.length) * 100)
      : 0;

  return (
    <aside className="min-w-0 rounded-2xl border border-border bg-card p-5 shadow-xs lg:sticky lg:top-0">
      {/* Syllabus Header & Progress */}
      <div className="space-y-3 border-b border-border pb-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <BookOpen className="size-4 text-primary" />
            <h2 className="text-lg font-semibold tracking-tight">
              Course Syllabus
            </h2>
          </div>
          <span className="rounded-md bg-muted px-2 py-0.5 font-mono text-sm text-muted-foreground">
            {lessons.length} {lessons.length === 1 ? "lesson" : "lessons"}
          </span>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <span>
              {completedCount} of {lessons.length} completed
            </span>
            <span className="font-mono font-medium text-foreground">
              {overallPercent}%
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-primary transition-all duration-300"
              style={{ width: `${overallPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Lessons List */}
      <ol className="mt-4 max-h-[calc(100vh-14rem)] space-y-2 overflow-y-auto pr-0.5">
        {lessons.map((item) => {
          const isActive =
            activeLessonId !== undefined && item.id === activeLessonId;
          const isCompleted =
            item.progress?.status === "COMPLETED" ||
            item.progress?.progressPercent === 100;

          return (
            <li key={item.id}>
              <Link
                to="/app/courses/$courseId/$lessonId"
                params={{ courseId, lessonId: item.id }}
                className={cn(
                  "group flex items-start gap-3 rounded-xl border p-3 transition-all",
                  isActive
                    ? "border-primary bg-primary/8 shadow-2xs"
                    : "border-transparent bg-muted/40 hover:border-border hover:bg-muted/70",
                )}
              >
                <span
                  className={cn(
                    "mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full border font-mono text-sm font-medium",
                    isActive
                      ? "border-primary bg-primary text-primary-foreground"
                      : isCompleted
                        ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                        : "border-border bg-background text-muted-foreground group-hover:text-foreground",
                  )}
                >
                  {isCompleted && !isActive ? (
                    <CheckCircle2 className="size-3.5" />
                  ) : (
                    item.sortOrder
                  )}
                </span>

                <div className="min-w-0 flex-1 space-y-1">
                  <p
                    className={cn(
                      "text-sm leading-snug",
                      isActive
                        ? "font-semibold text-foreground"
                        : "font-medium text-foreground/90",
                    )}
                  >
                    {item.title}
                  </p>

                  {item.description && (
                    <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                      {item.description}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-0.5 text-[11px] text-muted-foreground">
                    {item.estimatedMinutes != null && (
                      <span className="inline-flex items-center gap-1">
                        <Clock className="size-3" />
                        {item.estimatedMinutes} min
                      </span>
                    )}

                    {item.progress && (
                      <span className="font-mono">
                        {item.progress.status} · {item.progress.progressPercent}
                        %
                      </span>
                    )}
                  </div>
                </div>
              </Link>
            </li>
          );
        })}
      </ol>
    </aside>
  );
};

export default CourseLessonsList;
