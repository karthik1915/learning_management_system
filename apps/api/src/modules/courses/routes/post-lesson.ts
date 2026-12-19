import { Elysia, status, t } from "elysia";

import { doc } from "@/lib/openapi";
import { can } from "@/lib/permissions";
import { session } from "@/plugins/session";
import { coursesService } from "../services";

export const postAddLesson = new Elysia({ name: "courses.add-lesson" })
  .use(session)
  .post(
    "/:courseId/add-lesson",
    async ({ scope, tenantId, member, permissions, params, body }) => {
      const created = await scope((tx) =>
        coursesService(tx).lesson.addLessonToCourse(
          { tenantId, membershipId: member.id, permissions },
          params.courseId,
          {
            title: body.title.trim(),
            description: body.description?.trim() || undefined,
          },
        ),
      );

      if (!created) {
        return status(404, { message: "Course not found" });
      }

      return status(201, { id: created.id, lesson: created });
    },
    {
      beforeHandle: can("courses.manage"),
      detail: doc("Courses", "Add a lesson to a course", {
        description:
          "Creates a new DRAFT lesson at the end of the course's sort order with the given title and optional description.",
        permission: "courses.manage",
      }),
      params: t.Object({
        courseId: t.String({ format: "uuid" }),
      }),
      body: t.Object({
        title: t.String({ minLength: 1, maxLength: 200 }),
        description: t.Optional(t.String({ maxLength: 2000 })),
      }),
    },
  );
