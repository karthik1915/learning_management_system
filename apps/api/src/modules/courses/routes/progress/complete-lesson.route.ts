import { Elysia, t } from "elysia";
import {
  completeLessonRequestSchema,
  completeLessonResponseSchema,
} from "@lms/contracts";
import { doc } from "@/lib/openapi";
import { session } from "@/plugins/session";
import { coursesService } from "../../services";

/**
 *  POST - /courses/:courseId/lessons/:lessonId/complete
 *  Marks a lesson COMPLETED, optionally starts the next lesson, and rolls up enrollment progress.
 */
export const completeLessonRoute = new Elysia({
  name: "courses.progress.completeLesson",
})
  .use(session)
  .post(
    "/:courseId/lessons/:lessonId/complete",
    async ({ scope, tenantId, member, params, body }) => {
      return await scope((tx) =>
        coursesService(tx).progress.completeLesson(
          tenantId,
          member.id,
          params.courseId,
          params.lessonId,
          {
            timeSpentDeltaSeconds: body.timeSpentDeltaSeconds,
            startNext: body.startNext,
          },
        ),
      );
    },
    {
      detail: doc("Courses", "Complete lesson", {
        description:
          "Marks the lesson COMPLETED, optionally initializes the next lesson, and completes the course rollup if it was the last lesson.",
        permission: "courses.read",
      }),
      params: t.Object({
        courseId: t.String({ format: "uuid" }),
        lessonId: t.String({ format: "uuid" }),
      }),
      body: completeLessonRequestSchema,
      response: completeLessonResponseSchema,
    },
  );
