import { Elysia, status, t } from "elysia";
import { doc } from "@/lib/openapi";
import { can } from "@/lib/permissions";
import { session } from "@/plugins/session";

import { coursesService } from "../services";

export const getLessonRoute = new Elysia({ name: "courses.lesson.get" })
  .use(session)
  .get(
    "/:courseId/lessons/:lessonId",
    async ({ scope, tenantId, member, permissions, params }) =>
      (await scope((tx) =>
        coursesService(tx).lesson.detail(
          { tenantId, membershipId: member.id, permissions },
          params.courseId,
          params.lessonId,
        ),
      )) ?? status(404, { error: "LESSON_NOT_FOUND" }),
    {
      beforeHandle: can("courses.read"),
      detail: doc("Courses", "Get detailed information for a single lesson", {
        description:
          "Returns a single lesson within a course along with its blocks, lock status (sequential unlock), and viewer progress. Returns 404 when the course or lesson does not exist or the caller may not see it.",
        permission: "courses.read",
      }),
      params: t.Object({
        courseId: t.String({ format: "uuid" }),
        lessonId: t.String({ format: "uuid" }),
      }),
    },
  );
