import React, { useEffect } from 'react'

import { useQuery } from '@tanstack/react-query'
import { createFileRoute, Link } from '@tanstack/react-router'

import {
  ArrowLeft,
  BookOpen,
  FileText,
  Layers,
  ListChecks,
  Settings,
} from 'lucide-react'

import { courseQueries } from '#/queries/courses.ts'
import { cn } from '#/lib/utils'
import { buttonVariants } from '#/components/ui/button.tsx'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '#/components/ui/card.tsx'

import { useAppForm } from '#/components/dashboard/forms/course-edit/form.tsx'
import { CourseDataCard } from '#/components/dashboard/forms/course-edit/settings/course-data-form.tsx'
import { CourseDeliveryCard } from '#/components/dashboard/forms/course-edit/settings/course-delivery-card.tsx'
import { toast } from '#/components/ui/toast.tsx'
import { CourseSummaryCard } from '#/components/dashboard/forms/course-edit/summary/course-summary-card.tsx'
import CourseLessonContent from '#/components/dashboard/forms/course-edit/content/course-lesson-content.tsx'
import { CourseMetaDataCard } from '#/components/dashboard/forms/course-edit/settings/course-metadata-form.tsx'

export type EditCourseTab = 'settings' | 'details' | 'outcomes' | 'content'

export type EditCourseSearch = {
  tab?: EditCourseTab
  lessonId?: string
}

const VALID_TABS = new Set<EditCourseTab>([
  'settings',
  'details',
  'outcomes',
  'content',
])

const EDITOR_TABS: {
  id: EditCourseTab
  label: string
  icon: React.ComponentType<{ className?: string }>
}[] = [
  { id: 'settings', label: 'Settings', icon: Settings },
  { id: 'details', label: 'Details', icon: FileText },
  { id: 'outcomes', label: 'Learning outcomes', icon: ListChecks },
  { id: 'content', label: 'Content', icon: BookOpen },
]

export const Route = createFileRoute(
  '/_authenticated/app/courses/_/$courseId/edit',
)({
  validateSearch: (search: Record<string, unknown>): EditCourseSearch => {
    const rawTab = typeof search.tab === 'string' ? search.tab : undefined
    const tab =
      rawTab && VALID_TABS.has(rawTab as EditCourseTab)
        ? (rawTab as EditCourseTab)
        : undefined

    const lessonId =
      typeof search.lessonId === 'string' && search.lessonId.length > 0
        ? search.lessonId
        : undefined

    return { tab, lessonId }
  },
  component: CourseEditPage,
})

function CourseEditPage() {
  const { courseId } = Route.useParams()
  const { tab, lessonId } = Route.useSearch()

  const activeTab: EditCourseTab = tab ?? (lessonId ? 'content' : 'settings')

  const detailQuery = useQuery({
    ...courseQueries.detail(courseId),
    enabled: Boolean(courseId),
  })

  const lessonsQuery = useQuery({
    ...courseQueries.lessons(courseId),
    enabled: Boolean(courseId),
  })

  const course = detailQuery.data?.course
  const lessons = lessonsQuery.data?.lessons ?? []

  // Hook stays unconditionally at the top level before any early return
  const form = useAppForm({
    defaultValues: {
      title: course?.title,
      status: course?.level,
      summary: course?.summary,
      isSequentialUnlock: course?.isSequentialUnlock ?? false,
    },

    onSubmit: (data) => {
      toast.add({ description: JSON.stringify(data.value) })
    },
  })

  useEffect(() => {
    if (!course) return
    form.reset({
      title: course.title,
      status: course.level,
      summary: course.summary,
      isSequentialUnlock: course.isSequentialUnlock,
    })
  }, [course, form])

  if (detailQuery.status === 'pending') {
    return (
      <div className="p-6 text-sm text-muted-foreground">Loading editor...</div>
    )
  }

  if (detailQuery.status === 'error' || !course) {
    return (
      <div className="p-6 text-sm text-destructive">Failed to load course.</div>
    )
  }

  return (
    <div>
      {/* Top Bar + Workflow Tabs */}
      <header className="sticky top-3 z-20 ">
        <div className="mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              to="/app/courses/$courseId"
              params={{ courseId }}
              className={buttonVariants({ variant: 'secondary' })}
            >
              <ArrowLeft className="size-3.5" />
              Course
            </Link>
            <div>
              <h1 className="font-semibold text-2xl leading-tight">
                {course.title}
              </h1>
            </div>
          </div>

          {/* Step Tabs */}
          <nav
            aria-label="Course editor steps"
            className="flex flex-wrap items-center gap-1"
          >
            {EDITOR_TABS.map(({ id, label, icon: Icon }) => {
              const isCurrent = activeTab === id
              return (
                <Link
                  key={id}
                  to="/app/courses/$courseId/edit"
                  params={{ courseId }}
                  search={(prev) => ({
                    ...prev,
                    tab: id,
                    lessonId: id === 'content' ? prev.lessonId : undefined,
                  })}
                  className={cn(
                    buttonVariants({
                      variant: isCurrent ? 'default' : 'ghost',
                    }),
                  )}
                >
                  <Icon className="size-3.5" />
                  {label}
                </Link>
              )
            })}
          </nav>
        </div>
      </header>

      {/* Main Workspace Grid */}
      <div className="mx-auto grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_280px] items-start mt-4">
        {/* Right Content Grid */}
        <main className="min-w-0">
          {activeTab === 'settings' && (
            <section className="flex flex-col gap-4 md:flex-row md:flex-wrap md:items-start">
              <div className="w-full md:w-[calc(50%-0.5rem)]">
                <CourseDataCard />
              </div>
              <div className="w-full md:w-[calc(50%-0.5rem)] space-y-4">
                <CourseMetaDataCard form={form} />
                <CourseDeliveryCard form={form} />
              </div>
            </section>
          )}

          {activeTab === 'details' && (
            <section className="grid grid-cols-1 gap-4">
              <div className="w-full">
                <CourseSummaryCard form={form} />
              </div>
            </section>
          )}

          {activeTab === 'outcomes' && (
            <section className="grid grid-cols-1 gap-4 md:grid-cols-2 ">
              <div className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">
                Learning Outcomes Builder Grid
              </div>
              <div className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">
                Outcome Mapping Grid
              </div>
            </section>
          )}

          {activeTab === 'content' && <CourseLessonContent />}
        </main>

        {/* Left Sidebar */}
        <aside className="space-y-4 lg:sticky lg:top-15">
          <Card>
            <CardHeader>
              <CardTitle>Quick Lesson Jump</CardTitle>
            </CardHeader>
            <CardContent>
              {lessonsQuery.status === 'pending' ? (
                <p className="text-xs text-muted-foreground">
                  Loading lessons...
                </p>
              ) : lessons.length === 0 ? (
                <p className="text-xs text-muted-foreground">No lessons yet.</p>
              ) : (
                <ul className="space-y-1">
                  {lessons.map((item) => {
                    const selected = item.id === lessonId
                    return (
                      <li key={item.id}>
                        <Link
                          to="/app/courses/$courseId/edit"
                          params={{ courseId }}
                          search={{ tab: 'content', lessonId: item.id }}
                          className={cn(
                            'block rounded-lg px-2.5 py-1.5 transition-colors truncate',
                            selected
                              ? 'bg-primary/10 font-medium text-primary'
                              : 'hover:bg-accent',
                          )}
                        >
                          {item.sortOrder}. {item.title}
                        </Link>
                      </li>
                    )
                  })}
                </ul>
              )}
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  )
}
