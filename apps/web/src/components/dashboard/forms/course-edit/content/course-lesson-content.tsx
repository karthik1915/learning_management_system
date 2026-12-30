import { BookOpen } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { getRouteApi } from "@tanstack/react-router";

import { courseQueries } from "#/queries/courses.ts";
import { RenderBlockEdit } from "./renderBlockEdit";

import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "#/components/ui/empty.tsx";
import { AddLessonDialog } from "#/components/dashboard/dialogs/add-lesson";
import { AddBlockDialog } from "#/components/dashboard/dialogs/add-lesson-block";
import { EditLessonDialog } from "#/components/dashboard/dialogs/edit-lesson";

const routeApi = getRouteApi("/_authenticated/app/courses/_/$courseId/edit");

const CourseLessonContent = () => {
  const { courseId } = routeApi.useParams();
  const { lessonId } = routeApi.useSearch();

  const hasLessonContext = Boolean(courseId && lessonId);

  const { data, status } = useQuery({
    ...courseQueries.lesson(courseId, lessonId ?? ""),
    enabled: hasLessonContext,
  });

  const renderEmptyState = (title: string, description: string) => (
    <Empty className="border-border border py-12">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <BookOpen />
        </EmptyMedia>
        <EmptyTitle>{title}</EmptyTitle>
        <EmptyDescription>{description}</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <AddLessonDialog courseId={courseId} />
      </EmptyContent>
    </Empty>
  );

  if (!hasLessonContext) {
    return renderEmptyState(
      "No lesson selected",
      "Pick a lesson from Quick Lesson Jump, or add a new lesson to start editing its blocks.",
    );
  }

  if (status === "pending") {
    return <div>Loading</div>;
  }

  if (status === "error") {
    return <div>error</div>;
  }

  const lesson = data.lesson;

  return (
    <section>
      <header className="mb-4 flex items-center justify-between">
        <h1 className="text-xl">
          {lesson.sortOrder} - {lesson.title}
        </h1>
        <div className="flex items-center justify-between gap-2">
          <EditLessonDialog
            courseId={courseId}
            lessonId={lessonId!}
            title={lesson.title}
            description={lesson.description}
          />
          <AddBlockDialog courseId={courseId} lessonId={lessonId!} />
        </div>
      </header>

      <div>
        {lesson.blocks.map((block) => (
          <RenderBlockEdit
            key={block.id}
            lessonId={lessonId!} // Lesson Id is always truthy
            courseId={courseId}
            block={block}
          />
        ))}
      </div>
    </section>
  );
};

export { CourseLessonContent };
