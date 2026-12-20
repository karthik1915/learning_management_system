import { Elysia, status, t } from "elysia";

import { doc } from "@/lib/openapi";
import { can } from "@/lib/permissions";
import { session } from "@/plugins/session";
import { quizService } from "../services";
import { coursesService } from "@/modules/courses/services";

const optionKeySchema = t.Union([
  t.Literal("option1"),
  t.Literal("option2"),
  t.Literal("option3"),
  t.Literal("option4"),
]);

const quizTypeSchema = t.Union([
  t.Literal("LESSON"),
  t.Literal("DAILY_CHALLENGE"),
  t.Literal("PRACTICE"),
]);

function normalizePermissions(permissions: unknown): string[] {
  if (!Array.isArray(permissions)) return [];
  return permissions.filter((item): item is string => typeof item === "string");
}

export const postLessonQuizRoute = new Elysia({
  name: "courses.post-lesson-quiz",
})
  .use(session)
  .post(
    "/courses/:courseId/lessons/:lessonId/quizzes",
    async ({ scope, tenantId, member, permissions, params, body }) => {
      const viewer = {
        tenantId,
        membershipId: member.id,
        permissions: normalizePermissions(permissions),
      };

      try {
        const result = await scope(async (tx) => {
          const created = await quizService(tx).createQuiz(viewer, {
            courseId: params.courseId,
            lessonId: params.lessonId,
            quizType: body.quizType ?? "LESSON",
            title: body.title,
            question: body.question,
            options: body.options,
            correctOption: body.correctOption,
            hint: body.hint,
            metadata: body.metadata,
          });

          let updatedBlock = null;
          if (body.blockId) {
            updatedBlock = await coursesService(tx).lesson.updateBlock(viewer, {
              courseId: params.courseId,
              lessonId: params.lessonId,
              blockId: body.blockId,
              patch: {
                blockType: "QUIZ",
                refId: created.id,
              },
            });

            if (!updatedBlock) {
              throw new Error("BLOCK_NOT_FOUND");
            }
          }

          return {
            ...created,
            blockId: updatedBlock?.id ?? null,
            block: updatedBlock,
          };
        });

        return status(201, result);
      } catch (err) {
        if (err instanceof Error) {
          if (err.message === "INVALID_QUIZ_SCOPE") {
            return status(400, { error: "INVALID_QUIZ_SCOPE" });
          }
          if (err.message === "FORBIDDEN_COURSE_EDIT") {
            return status(403, { error: "FORBIDDEN_COURSE_EDIT" });
          }
          if (err.message === "INVALID_BLOCK_CONTENT") {
            return status(400, {
              error: "INVALID_BLOCK_CONTENT",
              message:
                "Block payload does not satisfy the required fields for its blockType.",
            });
          }
          if (err.message === "BLOCK_NOT_FOUND") {
            return status(404, { error: "BLOCK_NOT_FOUND" });
          }
        }
        throw err;
      }
    },
    {
      beforeHandle: can("courses.manage"),
      detail: doc("Courses", "Create a lesson quiz", {
        description:
          "Creates a quiz and optionally links its ID to a lesson block's refId in one transaction.",
        permission: "courses.manage",
      }),
      params: t.Object({
        courseId: t.String({ format: "uuid" }),
        lessonId: t.String({ format: "uuid" }),
      }),
      body: t.Object({
        blockId: t.Optional(t.String({ format: "uuid" })),
        quizType: t.Optional(quizTypeSchema),
        title: t.String({ minLength: 1, maxLength: 200 }),
        question: t.String({ minLength: 1 }),
        options: t.Object({
          option1: t.String({ minLength: 1 }),
          option2: t.String({ minLength: 1 }),
          option3: t.String({ minLength: 1 }),
          option4: t.String({ minLength: 1 }),
        }),
        correctOption: optionKeySchema,
        hint: t.Optional(t.Nullable(t.String({ maxLength: 500 }))),
        metadata: t.Optional(t.Record(t.String(), t.Unknown())),
      }),
    },
  );
