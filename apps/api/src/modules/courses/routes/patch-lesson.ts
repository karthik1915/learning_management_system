import { Elysia, status, t } from "elysia";

import { doc } from "@/lib/openapi";
import { can } from "@/lib/permissions";
import { session } from "@/plugins/session";
import { coursesService } from "../services";

function normalizePermissions(permissions: unknown): string[] {
  if (!Array.isArray(permissions)) return [];
  return permissions.filter((item): item is string => typeof item === "string");
}

export const patchLesson = new Elysia({ name: "courses.update-lesson" })
  .use(session)
  .patch(
    "/:courseId/lessons/:lessonId",
    async ({ scope, tenantId, member, permissions, params, body }) => {
      try {
        const updated = await scope((tx) =>
          coursesService(tx).lesson.updateLesson(
            {
              tenantId,
              membershipId: member.id,
              permissions: normalizePermissions(permissions),
            },
            {
              courseId: params.courseId,
              lessonId: params.lessonId,
              title: body.title,
              description: body.description,
            },
          ),
        );

        if (!updated) {
          return status(404, { error: "LESSON_NOT_FOUND" });
        }

        return status(200, { id: updated.id, lesson: updated });
      } catch (err) {
        if (err instanceof Error && err.message === "FORBIDDEN_COURSE_EDIT") {
          return status(403, { error: "FORBIDDEN_COURSE_EDIT" });
        }
        throw err;
      }
    },
    {
      beforeHandle: can("courses.manage"),
      detail: doc("Courses", "Update a lesson", {
        description:
          "Updates a lesson's title and optional description within a course.",
        permission: "courses.manage",
      }),
      params: t.Object({
        courseId: t.String({ format: "uuid" }),
        lessonId: t.String({ format: "uuid" }),
      }),
      body: t.Object({
        title: t.String({ minLength: 1, maxLength: 200 }),
        description: t.Optional(t.Nullable(t.String({ maxLength: 2000 }))),
      }),
    },
  );
