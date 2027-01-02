import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { CheckCircle2, ChevronLeft, Clock, Edit, Lock } from "lucide-react";

import type { CourseLessonListItem } from "@lms/contracts";
import { Badge } from "#/components/ui/badge.tsx";
import { buttonVariants } from "#/components/ui/button.tsx";
import { Skeleton } from "#/components/ui/skeleton.tsx";
import { courses } from "#/queries/courses/index";
import { RenderBlockContent } from "#/components/dashboard/courses/render-block-content";
import CourseFooterActions from "./-components/footer-actions";

export const Route = createFileRoute(
  "/_authenticated/app/courses/$courseId/$lessonId",
)({
  component: LessonDetailPage,
});

function extractLessonsArray(raw: unknown): CourseLessonListItem[] {
  if (Array.isArray(raw)) return raw as CourseLessonListItem[];
  if (
    raw &&
    typeof raw === "object" &&
    "lessons" in raw &&
    Array.isArray((raw as { lessons?: unknown }).lessons)
  ) {
    return (raw as { lessons: CourseLessonListItem[] }).lessons;
  }
  return [];
}

function LessonDetailSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Skeleton className="h-9 w-40 rounded-lg" />
        <Skeleton className="h-9 w-28 rounded-lg" />
      </div>
      <div className="space-y-2.5">
        <Skeleton className="h-8 w-2/3 rounded-lg" />
        <Skeleton className="h-4 w-full rounded-lg" />
      </div>
      <Skeleton className="h-36 w-full rounded-2xl" />
      <Skeleton className="h-36 w-full rounded-2xl" />
    </div>
  );
}

function LessonDetailPage() {
  const { courseId, lessonId } = Route.useParams();

  // Client-side parallel queries; lessons list can reuse stale cache immediately
  const lessonQuery = useQuery({
    ...courses.lessons.detail(courseId, lessonId),
    enabled: Boolean(courseId && lessonId),
  });

  const lessonsListQuery = useQuery({
    ...courses.lessons.list(courseId),
    enabled: Boolean(courseId),
    staleTime: 30_000,
  });

  if (lessonQuery.status === "pending") {
    return <LessonDetailSkeleton />;
  }

  if (lessonQuery.status === "error") {
    return (
      <div className="space-y-3 rounded-2xl border border-destructive/30 bg-card p-6">
        <p className="text-sm font-medium text-destructive">
          Lesson not found or unavailable.
        </p>
        <Link
          to="/app/courses/$courseId"
          params={{ courseId }}
          className={buttonVariants({ variant: "secondary", size: "sm" })}
        >
          <ChevronLeft className="mr-1 size-4" />
          Back to Course Overview
        </Link>
      </div>
    );
  }

  const { lesson, viewer } = lessonQuery.data;
  const sortedBlocks = [...lesson.blocks].sort(
    (a, b) => a.sortOrder - b.sortOrder,
  );

  const orderedLessons = extractLessonsArray(lessonsListQuery.data).sort(
    (a, b) => a.sortOrder - b.sortOrder,
  );
  const currentIndex = orderedLessons.findIndex((item) => item.id === lessonId);
  const prevLesson = currentIndex > 0 ? orderedLessons[currentIndex - 1] : null;
  const nextLesson =
    currentIndex >= 0 && currentIndex < orderedLessons.length - 1
      ? orderedLessons[currentIndex + 1]
      : null;

  const sidebarLesson =
    currentIndex >= 0 ? orderedLessons[currentIndex] : undefined;
  const effectiveProgress = sidebarLesson?.progress ?? lesson.progress;
  const isCompleted =
    effectiveProgress?.status === "COMPLETED" ||
    effectiveProgress?.progressPercent === 100;

  return (
    <article className="space-y-2">
      {/* Top Navigation & Edit Action */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          className={buttonVariants({ variant: "secondary", size: "sm" })}
          to="/app/courses/$courseId"
          params={{ courseId }}
        >
          <ChevronLeft className="mr-1 size-4" />
          Back to Course Overview
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          {lesson.estimatedMinutes != null && (
            <Badge variant="secondary" className="gap-1 font-mono text-xs">
              <Clock className="size-3" />
              {lesson.estimatedMinutes} min
            </Badge>
          )}
          {viewer.canEdit && (
            <Link
              className={buttonVariants({ variant: "secondary", size: "sm" })}
              to="/app/courses/$courseId/edit"
              params={{ courseId }}
              search={{ lessonId }}
            >
              <Edit className="mr-1.5 size-3.5" />
              Edit Lesson
            </Link>
          )}
        </div>
      </div>

      <div className="flex min-h-full flex-col gap-6">
        {/* Lesson Header */}
        <header className="space-y-2 border-b border-border pb-2">
          <div className="flex items-center gap-2">
            {isCompleted && (
              <Badge
                variant="secondary"
                className="gap-1 border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
              >
                <CheckCircle2 className="size-3" />
                Completed
              </Badge>
            )}
          </div>

          <h1 className="text-4xl tracking-tight">{lesson.title}</h1>

          {lesson.description && (
            <p className="text-sm leading-relaxed text-muted-foreground">
              {lesson.description}
            </p>
          )}
        </header>

        {/* Lesson Body / Blocks */}
        {lesson.locked ? (
          <div className="space-y-2 rounded-2xl border border-border bg-card p-6">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <Lock className="size-4 text-muted-foreground" />
              Lesson Locked
            </div>
            <p className="text-sm text-muted-foreground">
              Complete previous required lessons to unlock this content.
            </p>
          </div>
        ) : sortedBlocks.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-card/60 p-8 text-center text-sm text-muted-foreground">
            No blocks in this lesson yet.
          </div>
        ) : (
          <ol className="space-y-4">
            {sortedBlocks.map((block) => (
              <li key={block.id}>
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-3xl mb-2">{block.title}</h2>
                </div>
                <RenderBlockContent block={block} />
              </li>
            ))}
          </ol>
        )}

        {/* Always-Rendered Previous & Next Completion Actions */}
        <CourseFooterActions
          key={lessonId}
          courseId={courseId}
          lessonId={lessonId}
          previousLessonId={prevLesson?.id ?? null}
          nextLessonId={nextLesson?.id ?? null}
          isNextLocked={Boolean(nextLesson?.locked && !nextLesson.isPreview)}
          isCompleted={isCompleted}
          isLessonsLoading={lessonsListQuery.isPending}
          startNext
        />
      </div>
    </article>
  );
}
