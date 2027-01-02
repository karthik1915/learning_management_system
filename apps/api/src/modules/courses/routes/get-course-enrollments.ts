import { Elysia, status, t } from "elysia";
import { doc } from "@/lib/openapi";
import { can } from "@/lib/permissions";
import { session } from "@/plugins/session";

import { coursesService } from "../services";

/**
 * GET - /courses/:courseId/enrollments
 * Lists active enrollments for a course (used by the admin enrollments sheet).
 */
export const getCourseEnrollmentsRoute = new Elysia({
  name: "courses.courseId.enrollments.list",
})
  .use(session)
  .get(
    "/:courseId/enrollments",
    async ({ scope, tenantId, member, permissions, params, query }) => {
      const result = await scope((tx) =>
        coursesService(tx).enrollment.listEnrollmentsByCourse(
          { tenantId, membershipId: member.id, permissions },
          params.courseId,
          query,
        ),
      );

      if (!result) {
        return status(404, { error: "COURSE_NOT_FOUND" });
      }

      return result;
    },
    {
      beforeHandle: can("courses.read"),
      detail: doc("Courses", "List enrollments for a course", {
        description:
          "Returns paginated active enrollments for a course within the caller's tenant. Returns 404 when the course does not exist or the caller cannot access it.",
        permission: "courses.read",
      }),
      params: t.Object({ courseId: t.String({ format: "uuid" }) }),
      query: t.Object({
        q: t.Optional(t.String()),
        status: t.Optional(t.String()),
        page: t.Optional(t.Numeric({ minimum: 1 })),
        limit: t.Optional(t.Numeric({ minimum: 1, maximum: 100 })),
      }),
    },
  );
