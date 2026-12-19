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

export const postLessonBlock = new Elysia({
  name: "courses.add-lesson-block",
})
  .use(session)
  .post(
    "/:courseId/lessons/:lessonId/blocks",
    async ({ scope, tenantId, member, permissions, params, body }) => {
      try {
        const created = await scope((tx) =>
          coursesService(tx).lesson.addBlockToLesson(
            {
              tenantId,
              membershipId: member.id,
              permissions: normalizePermissions(permissions),
            },
            {
              courseId: params.courseId,
              lessonId: params.lessonId,
              blockType: body.blockType,
              title: body.title,
              bodyMarkdown: body.bodyMarkdown,
              resourceProvider: body.resourceProvider,
              resourceUrl: body.resourceUrl,
              resourceName: body.resourceName,
              mimeType: body.mimeType,
              sizeBytes: body.sizeBytes,
              durationSeconds: body.durationSeconds,
              refId: body.refId,
              config: body.config,
              isRequired: body.isRequired,
            },
          ),
        );

        if (!created) {
          return status(404, { error: "LESSON_NOT_FOUND" });
        }

        return status(201, { id: created.id, block: created });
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
      detail: doc("Courses", "Add a block to a lesson", {
        description:
          "Appends a new content block at the end of a lesson's sort order.",
        permission: "courses.manage",
      }),
      params: t.Object({
        courseId: t.String({ format: "uuid" }),
        lessonId: t.String({ format: "uuid" }),
      }),
      body: t.Object({
        blockType: blockTypeSchema,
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
