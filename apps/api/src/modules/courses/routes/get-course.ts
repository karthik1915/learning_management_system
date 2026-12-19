import { Elysia, status, t } from "elysia";
import { doc } from "@/lib/openapi";
import { can } from "@/lib/permissions";
import { session } from "@/plugins/session";

import { coursesService } from "../services";

/**
 *  GET - /courses/:courseId
 *  Used to get the list of courses for datatable.
 */
export const getCourseRoute = new Elysia({ name: "courses.courseId" })
  .use(session)
  .get(
    "/:courseId",
    async ({ scope, tenantId, member, permissions, params }) =>
      (await scope((tx) =>
        coursesService(tx).course.courseDetail(
          { tenantId, membershipId: member.id, permissions },
          params.courseId,
        ),
      )) ?? status(404, { error: "COURSE_NOT_FOUND" }),
    {
      beforeHandle: can("courses.read"),
      detail: doc("Courses", "Get a course with its lessons in order", {
        description:
          "Course details plus lessons ordered by position, each with a block outline (no content bodies or URLs). Students get their own progress and `locked` flags (sequential unlock); only published lessons are returned to them. Returns 404 when the course does not exist or the caller may not see it.",
        permission: "courses.read",
      }),
      params: t.Object({ courseId: t.String({ format: "uuid" }) }),
    },
  );
