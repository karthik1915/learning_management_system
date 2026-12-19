import Elysia, { t } from "elysia";
import { session } from "@/plugins/session";
import { coursesService } from "../services";

import { doc } from "@/lib/openapi";
import { can } from "@/lib/permissions";

export const updateCourse = new Elysia({ name: "course.update" })
  .use(session)
  .patch(
    "/:courseId",
    async ({ scope, tenantId, member, permissions, params, body }) => {
      const created = await scope((tx) =>
        coursesService(tx).course.updateCourseData(
          {
            tenantId,
            membershipId: member?.id,
            permissions,
          },
          params.courseId,
          body,
        ),
      );

      return {
        success: true,
        result: created,
      };
    },
    {
      beforeHandle: can("courses.manage"),
      detail: doc("Courses", "Update the existing course", {
        permission: "courses.manage",
      }),
      body: t.Any(),
    },
  );
