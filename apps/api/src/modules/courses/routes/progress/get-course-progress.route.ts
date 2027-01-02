import { Elysia, status, t } from "elysia";
import { doc } from "@/lib/openapi";
import { session } from "@/plugins/session";

import { getCourseLessonsProgressResponseSchema } from "@lms/contracts";

import { ProgressServiceError } from "@/errors";
import { coursesService } from "../../services";

const ADMIN_PROGRESS_PERMISSIONS = new Set([
  "courses.write",
  "courses.manage",
  "enrollments.read",
  "members.read",
]);

function canReadOtherMemberProgress(
  permissions: string[] | undefined,
): boolean {
  if (!permissions?.length) return false;
  return permissions.some((p) => ADMIN_PROGRESS_PERMISSIONS.has(p));
}

/**
 *  GET - /courses/:courseId/progress
 *  Returns sparse lesson progress rows for the caller's enrollment,
 *  or for a target student's membershipId when requested by an admin.
 */
export const getCourseProgressRoute = new Elysia({
  name: "courses.progress.get",
})
  .use(session)
  .get(
    "/:courseId/progress",
    async ({ scope, tenantId, member, permissions, params, query }) => {
      const targetMembershipId = query.membershipId ?? member.id;

      if (
        targetMembershipId !== member.id &&
        !canReadOtherMemberProgress(permissions)
      ) {
        return status(403, {
          error: "FORBIDDEN",
          message:
            "You do not have permission to view another member's progress",
        });
      }

      try {
        const result = await scope((tx) =>
          coursesService(tx).progress.getCourseLessonsProgress(
            tenantId,
            targetMembershipId,
            params.courseId,
          ),
        );
        return getCourseLessonsProgressResponseSchema.parse(result);
      } catch (err) {
        if (err instanceof ProgressServiceError) {
          return status(err.statusCode, {
            error: err.code,
            message: err.message,
          });
        }
        throw err;
      }
    },
    {
      detail: doc("Courses", "Get course lesson progress", {
        description:
          "Returns existing lesson progress rows for the current member's active enrollment, or for a specified `membershipId` when called by an admin/staff member in the same tenant.",
        permission: "courses.read",
      }),
      params: t.Object({ courseId: t.String({ format: "uuid" }) }),
      query: t.Object({
        membershipId: t.Optional(t.String({ format: "uuid" })),
      }),
    },
  );
