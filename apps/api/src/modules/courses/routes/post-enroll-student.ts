import { Elysia, status, t } from "elysia";
import { doc } from "@/lib/openapi";
import { can } from "@/lib/permissions";
import { session } from "@/plugins/session";

import { coursesService } from "../services";

/**
 * POST - /courses/:courseId/enroll/:membershipId
 * Enrolls a student membership into a course.
 */
export const postEnrollStudent = new Elysia({
  name: "courses.courseId.enroll.membershipId",
})
  .use(session)
  .post(
    "/:courseId/enroll/:membershipId",
    async ({ scope, tenantId, member, user, permissions, params }) => {
      const result = await scope((tx) =>
        coursesService(tx).enrollment.enrollStudent(
          {
            tenantId,
            membershipId: member.id,
            userId: user.id,
            permissions,
          },
          params.courseId,
          params.membershipId,
        ),
      );

      if (!result.ok) {
        if (result.code === "COURSE_NOT_FOUND") {
          return status(404, { error: "COURSE_NOT_FOUND" });
        }
        return status(409, { error: "ALREADY_ENROLLED" });
      }

      return status(201, { data: result.data });
    },
    {
      beforeHandle: can("courses.manage"),
      detail: doc("Courses", "Enroll a student into a course", {
        description:
          "Creates an active enrollment for the given membership in the course. Returns 404 if the course is not accessible and 409 if the student is already enrolled.",
        permission: "courses.manage",
      }),
      params: t.Object({
        courseId: t.String({ format: "uuid" }),
        membershipId: t.String({ format: "uuid" }),
      }),
    },
  );
