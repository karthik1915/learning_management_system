import { Elysia, status, t } from "elysia";
import {
  startCourseRequestSchema,
  startCourseResponseSchema,
} from "@lms/contracts";

import { doc } from "@/lib/openapi";
import { session } from "@/plugins/session";
import { coursesService } from "../../services";

/**
 *  POST - /courses/:courseId/start
 *  Initializes progress on the first published lesson for an enrolled student.
 */
export const startCourseRoute = new Elysia({
  name: "courses.progress.startCourse",
})
  .use(session)
  .post(
    "/:courseId/start",
    async ({ scope, tenantId, member, params }) => {
      const result = await scope((tx) =>
        coursesService(tx).progress.startCourse(
          tenantId,
          member.id,
          params.courseId,
        ),
      );
      return status(201, startCourseResponseSchema.parse(result));
    },
    {
      detail: doc("Courses", "Start course progress", {
        description:
          "Creates/upserts the initial lesson progress row for the first published lesson in the course and returns 201.",
        permission: "courses.read",
      }),
      params: t.Object({ courseId: t.String({ format: "uuid" }) }),
    },
  );
