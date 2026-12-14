import { useQuery } from '@tanstack/react-query'
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Edit,
  Lock,
} from 'lucide-react'

import { Badge } from '#/components/ui/badge.tsx'
import { Button, buttonVariants } from '#/components/ui/button.tsx'
import { Skeleton } from '#/components/ui/skeleton.tsx'
import { courseQueries } from '#/queries/courses.ts'

export const Route = createFileRoute(
  '/_authenticated/app/courses/$courseId/$lessonId',
)({
  loader: async ({ context, params }) => {
    await context.queryClient.query(
      courseQueries.lesson(params.courseId, params.lessonId),
    )
  },
  component: LessonDetailPage,
})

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
  )
}

function LessonDetailPage() {
  const { courseId, lessonId } = Route.useParams()
  const navigate = useNavigate()

  const { data, status } = useQuery(courseQueries.lesson(courseId, lessonId))
  const { data: lessonsData } = useQuery({
    ...courseQueries.lessons(courseId),
    enabled: Boolean(courseId),
  })

  if (status === 'pending') {
    return <LessonDetailSkeleton />
  }

  if (status === 'error' || !data) {
    return (
      <div className="space-y-3 rounded-2xl border border-destructive/30 bg-card p-6">
        <p className="text-sm font-medium text-destructive">
          Lesson not found or unavailable.
        </p>
        <Link
          to="/app/courses/$courseId"
          params={{ courseId }}
          className={buttonVariants({ variant: 'secondary', size: 'sm' })}
        >
          <ChevronLeft className="mr-1 size-4" />
          Back to Course Overview
        </Link>
      </div>
    )
  }

  const { lesson, viewer } = data
  const sortedBlocks = [...lesson.blocks].sort(
    (a, b) => a.sortOrder - b.sortOrder,
  )

  const orderedLessons = lessonsData?.lessons
    ? [...lessonsData.lessons].sort((a, b) => a.sortOrder - b.sortOrder)
    : []
  const currentIndex = orderedLessons.findIndex((item) => item.id === lessonId)
  const prevLesson = currentIndex > 0 ? orderedLessons[currentIndex - 1] : null
  const nextLesson =
    currentIndex >= 0 && currentIndex < orderedLessons.length - 1
      ? orderedLessons[currentIndex + 1]
      : null

  const isCompleted =
    lesson.progress?.status === 'COMPLETED' ||
    lesson.progress?.progressPercent === 100

  // TODO: Swap this handler for optimistic TanStack Query mutation + cache update
  // when wiring the mark-complete endpoint.
  const handleCompleteAndNavigate = async (targetLessonId: string | null) => {
    // 1. Mark current lesson (`lesson.id`) completed (optimistic update goes here later)
    // 2. Navigate to target lesson or back to course overview if at the end
    if (targetLessonId) {
      await navigate({
        to: '/app/courses/$courseId/$lessonId',
        params: { courseId, lessonId: targetLessonId },
      })
      return
    }

    await navigate({
      to: '/app/courses/$courseId',
      params: { courseId },
    })
  }

  return (
    <article className="space-y-6">
      {/* Top Navigation & Edit Action */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          className={buttonVariants({ variant: 'secondary', size: 'sm' })}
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
              className={buttonVariants({ variant: 'outline', size: 'sm' })}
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

      {/* Lesson Header */}
      <header className="space-y-2 border-b border-border pb-5">
        <div className="flex items-center gap-2">
          <span className="rounded-md bg-muted px-2 py-0.5 font-mono text-xs font-medium text-muted-foreground">
            Lesson {lesson.sortOrder}
          </span>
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

        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          {lesson.title}
        </h1>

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
            <li
              key={block.id}
              className="space-y-2.5 rounded-2xl border border-border bg-card p-5 shadow-2xs"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold">
                  {block.title ?? `${block.blockType} Block ${block.sortOrder}`}
                </span>
                <Badge variant="outline" className="font-mono text-[11px]">
                  {block.blockType}
                </Badge>
              </div>
              {/* Render block content/url/media based on block.blockType */}
            </li>
          ))}
        </ol>
      )}

      {/* Always-Rendered Previous & Next Completion Actions */}
      <nav
        aria-label="Lesson progression"
        className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4 sm:px-5"
      >
        <Button
          type="button"
          variant="outline"
          disabled={!prevLesson}
          onClick={() => {
            if (!prevLesson) return
            void handleCompleteAndNavigate(prevLesson.id)
          }}
        >
          <ChevronLeft className="mr-1.5 size-4" />
          Previous
        </Button>

        <Button
          type="button"
          variant="default"
          onClick={() => {
            void handleCompleteAndNavigate(nextLesson ? nextLesson.id : null)
          }}
        >
          <span>{nextLesson ? 'Next' : 'Finish Module'}</span>
          <ChevronRight className="ml-1.5 size-4" />
        </Button>
      </nav>
    </article>
  )
}
