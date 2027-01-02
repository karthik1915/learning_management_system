import { Elysia, status, t } from "elysia";
import { startLessonResponseSchema } from "@lms/contracts";
import { doc } from "@/lib/openapi";
import { session } from "@/plugins/session";
import { coursesService } from "../../services";

/**
 *  POST - /courses/:courseId/lessons/:lessonId/start
 *  Marks a specific published lesson as IN_PROGRESS (idempotent).
 */
export const startLessonRoute = new Elysia({
  name: "courses.progress.startLesson",
})
  .use(session)
  .post(
    "/:courseId/lessons/:lessonId/start",
    async ({ scope, tenantId, member, params }) => {
      const result = await scope((tx) =>
        coursesService(tx).progress.startLesson(
          tenantId,
          member.id,
          params.courseId,
          params.lessonId,
        ),
      );
      return status(201, startLessonResponseSchema.parse(result));
    },
    {
      detail: doc("Courses", "Start lesson progress", {
        description:
          "Upserts lesson progress as IN_PROGRESS without downgrading COMPLETED lessons, returning nextLessonId and 201.",
        permission: "courses.read",
      }),
      params: t.Object({
        courseId: t.String({ format: "uuid", error: "Invalid Course Id" }),
        lessonId: t.String({ format: "uuid", error: "Invalid Lesson Id" }),
      }),
    },
  );
