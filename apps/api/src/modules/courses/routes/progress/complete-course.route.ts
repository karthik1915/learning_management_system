import { Elysia, status, t } from "elysia";
import { completeCourseResponseSchema } from "@lms/contracts";
import { doc } from "@/lib/openapi";
import { session } from "@/plugins/session";
import { coursesService } from "../../services";

/**
 *  POST - /courses/:courseId/complete
 *  Recomputes and finalizes course enrollment completion state.
 */
export const completeCourseRoute = new Elysia({
  name: "courses.progress.completeCourse",
})
  .use(session)
  .post(
    "/:courseId/complete",
    async ({ scope, tenantId, member, params }) => {
      const result = await scope((tx) =>
        coursesService(tx).progress.completeCourse(
          tenantId,
          member.id,
          params.courseId,
        ),
      );
      return completeCourseResponseSchema.parse(result);
    },
    {
      detail: doc("Courses", "Complete course", {
        description:
          "Rolls up enrollment progress against published lessons and returns the updated enrollment completion summary.",
        permission: "courses.read",
      }),
      params: t.Object({ courseId: t.String({ format: "uuid" }) }),
    },
  );
