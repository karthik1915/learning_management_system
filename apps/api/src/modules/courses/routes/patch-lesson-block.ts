// apps/api/src/modules/courses/routes/update-lesson-block.route.ts
import { Elysia, status, t } from "elysia";

import { doc } from "@/lib/openapi";
import { can } from "@/lib/permissions";
import { session } from "@/plugins/session";
import { coursesService } from "../services";

const blockTypeSchema = t.Union([
  t.Literal("TEXT"),
  t.Literal("VIDEO"),
  t.Literal("DOCUMENT"),
  t.Literal("LINK"),
  t.Literal("CODING"),
  t.Literal("QUIZ"),
]);

const resourceProviderSchema = t.Union([
  t.Literal("YOUTUBE"),
  t.Literal("VIMEO"),
  t.Literal("UPLOAD"),
  t.Literal("EXTERNAL"),
]);

function normalizePermissions(permissions: unknown): string[] {
  if (!Array.isArray(permissions)) return [];
  return permissions.filter((item): item is string => typeof item === "string");
}

export const patchLessonBlock = new Elysia({
  name: "courses.update-lesson-block",
})
  .use(session)
  .patch(
    "/:courseId/lessons/:lessonId/blocks/:blockId",
    async ({ scope, tenantId, member, permissions, params, body }) => {
      try {
        const updated = await scope((tx) =>
          coursesService(tx).lesson.updateBlock(
            {
              tenantId,
              membershipId: member.id,
              permissions: normalizePermissions(permissions),
            },
            {
              courseId: params.courseId,
              lessonId: params.lessonId,
              blockId: params.blockId,
              patch: body,
            },
          ),
        );

        if (!updated) {
          return status(404, { error: "BLOCK_NOT_FOUND" });
        }

        return status(200, updated);
      } catch (err) {
        if (err instanceof Error && err.message === "FORBIDDEN_COURSE_EDIT") {
          return status(403, { error: "FORBIDDEN_COURSE_EDIT" });
        }
        if (err instanceof Error && err.message === "INVALID_BLOCK_CONTENT") {
          return status(400, {
            error: "INVALID_BLOCK_CONTENT",
            message:
              "Block payload does not satisfy the required fields for its blockType.",
          });
        }
        throw err;
      }
    },
    {
      beforeHandle: can("courses.manage"),
      detail: doc("Courses", "Update a lesson block", {
        description:
          "Updates a block's type, metadata, or content payload within a tenant-scoped course lesson.",
        permission: "courses.manage",
      }),
      params: t.Object({
        courseId: t.String({ format: "uuid" }),
        lessonId: t.String({ format: "uuid" }),
        blockId: t.String({ format: "uuid" }),
      }),
      body: t.Object({
        blockType: t.Optional(blockTypeSchema),
        title: t.Optional(t.Nullable(t.String({ maxLength: 200 }))),
        bodyMarkdown: t.Optional(t.Nullable(t.String())),

        resourceProvider: t.Optional(t.Nullable(resourceProviderSchema)),
        resourceUrl: t.Optional(t.Nullable(t.String({ maxLength: 2048 }))),
        resourceName: t.Optional(t.Nullable(t.String({ maxLength: 255 }))),

        mimeType: t.Optional(t.Nullable(t.String({ maxLength: 127 }))),
        sizeBytes: t.Optional(t.Nullable(t.Integer({ minimum: 0 }))),
        durationSeconds: t.Optional(t.Nullable(t.Integer({ minimum: 0 }))),

        refId: t.Optional(t.Nullable(t.String({ format: "uuid" }))),
        config: t.Optional(t.Record(t.String(), t.Unknown())),
        isRequired: t.Optional(t.Boolean()),
      }),
    },
  );
