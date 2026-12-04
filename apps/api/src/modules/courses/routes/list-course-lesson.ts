import { Elysia, status, t } from "elysia";
import { doc } from "@/lib/openapi";
import { can } from "@/lib/permissions";
import { session } from "@/plugins/session";

import { coursesService } from "../services";

export const listCourseLessonsRoute = new Elysia({
  name: "courses.lessons.list",
})
  .use(session)
  .get(
    "/:courseId/lessons",
    async ({ scope, tenantId, member, permissions, params }) =>
      (await scope((tx) =>
        coursesService(tx).getCourseLessons(
          { tenantId, membershipId: member.id, permissions },
          params.courseId,
        ),
      )) ?? status(404, { error: "COURSE_NOT_FOUND" }),
    {
      beforeHandle: can("courses.read"),
      detail: doc("Courses", "List lessons metadata for a course", {
        description:
          "Returns ordered lesson metadata, lock status, and viewer progress without full block payloads.",
        permission: "courses.read",
      }),
      params: t.Object({ courseId: t.String({ format: "uuid" }) }),
    },
  );
