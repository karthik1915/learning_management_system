import { useMemo } from "react";

import { cn } from "#/lib/utils";
import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";

import {
  ArrowLeft,
  BookOpen,
  FileText,
  ListChecks,
  Plus,
  Settings,
} from "lucide-react";

import { courseQueries } from "#/queries/courses.ts";
import { Button, buttonVariants } from "#/components/ui/button.tsx";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "#/components/ui/card.tsx";

import { Tabs } from "#/components/ui/animated/tabs";
import type { TabItem } from "#/components/ui/animated/tabs";

import { CourseDataCard } from "#/components/dashboard/forms/course-edit/settings/course-data-form.tsx";
import { CourseSummaryCard } from "#/components/dashboard/forms/course-edit/summary/course-summary-card.tsx";
import { CourseMetaDataCard } from "#/components/dashboard/forms/course-edit/settings/course-metadata-form.tsx";
import { CourseLessonContent } from "#/components/dashboard/forms/course-edit/content/course-lesson-content.tsx";

import { AddLessonDialog } from "#/components/dashboard/dialogs/add-lesson";

export type EditCourseTab = "settings" | "details" | "outcomes" | "content";

export type EditCourseSearch = {
  tab?: EditCourseTab;
  lessonId?: string;
};

const VALID_TABS = new Set<EditCourseTab>([
  "settings",
  "details",
  "outcomes",
  "content",
]);

export const Route = createFileRoute(
  "/_authenticated/app/courses/_/$courseId/edit",
)({
  validateSearch: (search: Record<string, unknown>): EditCourseSearch => {
    const rawTab = typeof search.tab === "string" ? search.tab : undefined;
    const tab =
      rawTab && VALID_TABS.has(rawTab as EditCourseTab)
        ? (rawTab as EditCourseTab)
        : undefined;

    const lessonId =
      typeof search.lessonId === "string" && search.lessonId.length > 0
        ? search.lessonId
        : undefined;

    return { tab, lessonId };
  },
  component: CourseEditPage,
});

function CourseEditPage() {
  const { courseId } = Route.useParams();
  const { tab, lessonId } = Route.useSearch();
  const navigate = Route.useNavigate();

  const activeTab: EditCourseTab = tab ?? (lessonId ? "content" : "settings");

  const detailQuery = useQuery({
    ...courseQueries.detail(courseId),
    enabled: Boolean(courseId),
  });

  const lessonsQuery = useQuery({
    ...courseQueries.lessons(courseId),
    enabled: Boolean(courseId),
  });

  const editorTabs = useMemo<TabItem[]>(
    () => [
      {
        value: "settings",
        label: "Settings",
        icon: <Settings className="size-4" />,
        content: (
          <section className="flex flex-col gap-4 md:flex-row md:flex-wrap md:items-start">
            <div className="w-full md:w-[calc(50%-0.5rem)]">
              <CourseDataCard />
            </div>
            <div className="w-full md:w-[calc(50%-0.5rem)] space-y-4">
              <CourseMetaDataCard />
            </div>
          </section>
        ),
      },
      {
        value: "details",
        label: "Details",
        icon: <FileText className="size-4" />,
        content: (
          <section className="grid grid-cols-1 gap-4">
            <div className="w-full">
              <CourseSummaryCard />
            </div>
          </section>
        ),
      },
      {
        value: "outcomes",
        label: "Learning outcomes",
        icon: <ListChecks className="size-4" />,
        content: (
          <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">
              Learning Outcomes Builder Grid
            </div>
            <div className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">
              Outcome Mapping Grid
            </div>
          </section>
        ),
      },
      {
        value: "content",
        label: "Content",
        icon: <BookOpen className="size-4" />,
        count: lessonsQuery.data?.lessons.length,
        content: <CourseLessonContent />,
      },
    ],
    [lessonsQuery.data?.lessons.length],
  );

  const course = detailQuery.data?.course;
  const lessons = lessonsQuery.data?.lessons ?? [];

  if (detailQuery.status === "pending") {
    return <div>Loading editor...</div>;
  }

  if (detailQuery.status === "error" || !course) {
    return <div>Failed to load course.</div>;
  }

  const handleTabChange = (nextValue: string) => {
    const nextTab = nextValue as EditCourseTab;
    void navigate({
      search: (prev) => ({
        ...prev,
        tab: nextTab,
        lessonId: nextTab === "content" ? prev.lessonId : undefined,
      }),
    });
  };

  return (
    <section className="h-full w-full p-4 pt-0">
      <header className="mt-2">
        <div className="mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <Link
              to="/app/courses/$courseId"
              params={{ courseId }}
              className={buttonVariants({ variant: "secondary" })}
            >
              <ArrowLeft className="size-3.5" />
              Course
            </Link>
            <h1 className="text-2xl font-semibold leading-tight">
              {course.title}
            </h1>
          </div>
        </div>
      </header>

      <div className="mx-auto grid grid-cols-1 items-start gap-4 pt-4 lg:grid-cols-[minmax(0,1fr)_280px]">
        <main className="min-w-0">
          <Tabs
            label="Course editor steps"
            variant="pill"
            value={activeTab}
            onValueChange={handleTabChange}
            items={editorTabs}
          />
        </main>

        <aside className="space-y-4 lg:sticky lg:top-15">
          <Card>
            <CardHeader>
              <CardTitle>Quick Lesson Jump</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {lessonsQuery.status === "pending" ? (
                <p className="text-sm text-muted-foreground">
                  Loading lessons...
                </p>
              ) : lessons.length === 0 ? (
                <p className="text-sm text-muted-foreground">No lessons yet.</p>
              ) : (
                <ul className="space-y-1">
                  {lessons.map((item) => {
                    const selected = item.id === lessonId;
                    return (
                      <li key={item.id}>
                        <Link
                          to="/app/courses/$courseId/edit"
                          params={{ courseId }}
                          search={{ tab: "content", lessonId: item.id }}
                          className={cn(
                            "block truncate rounded-lg px-2.5 py-1.5 text-sm transition-colors",
                            selected
                              ? "bg-primary/10 font-medium text-primary"
                              : "hover:bg-accent",
                          )}
                        >
                          {item.sortOrder}. {item.title}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}

              <AddLessonDialog
                courseId={courseId}
                trigger={
                  <Button type="button" variant="outline" className="w-full">
                    <Plus className="size-4" />
                    Add Lesson
                  </Button>
                }
              />
            </CardContent>
          </Card>
        </aside>
      </div>
    </section>
  );
}
