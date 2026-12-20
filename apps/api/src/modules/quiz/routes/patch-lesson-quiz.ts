import { Elysia, status, t } from "elysia";

import { doc } from "@/lib/openapi";
import { can } from "@/lib/permissions";
import { session } from "@/plugins/session";
import { quizService } from "../services";

const optionKeySchema = t.Union([
  t.Literal("option1"),
  t.Literal("option2"),
  t.Literal("option3"),
  t.Literal("option4"),
]);

function normalizePermissions(permissions: unknown): string[] {
  if (!Array.isArray(permissions)) return [];
  return permissions.filter((item): item is string => typeof item === "string");
}

export const patchLessonQuizRoute = new Elysia({
  name: "courses.patch-lesson-quiz",
})
  .use(session)
  .patch(
    "/courses/:courseId/lessons/:lessonId/quizzes/:quizId",
    async ({ scope, tenantId, member, permissions, params, body }) => {
      const updated = await scope((tx) =>
        quizService(tx).updateQuiz(
          {
            tenantId,
            membershipId: member.id,
            permissions: normalizePermissions(permissions),
          },
          {
            quizId: params.quizId,
            courseId: params.courseId,
            lessonId: params.lessonId,
            title: body.title,
            question: body.question,
            options: body.options,
            correctOption: body.correctOption,
            hint: body.hint,
            metadata: body.metadata,
          },
        ),
      );

      if (!updated) {
        return status(404, { error: "QUIZ_NOT_FOUND" });
      }

      return status(200, updated);
    },
    {
      beforeHandle: can("courses.manage"),
      detail: doc("Courses", "Update a lesson quiz", {
        description:
          "Updates an existing tenant-scoped lesson quiz in place without altering historical attempt rows.",
        permission: "courses.manage",
      }),
      params: t.Object({
        courseId: t.String({ format: "uuid" }),
        lessonId: t.String({ format: "uuid" }),
        quizId: t.String({ format: "uuid" }),
      }),
      body: t.Object({
        title: t.Optional(t.String({ minLength: 1, maxLength: 200 })),
        question: t.Optional(t.String({ minLength: 1 })),
        options: t.Optional(
          t.Object({
            option1: t.String({ minLength: 1 }),
            option2: t.String({ minLength: 1 }),
            option3: t.String({ minLength: 1 }),
            option4: t.String({ minLength: 1 }),
          }),
        ),
        correctOption: t.Optional(optionKeySchema),
        hint: t.Optional(t.Nullable(t.String({ maxLength: 500 }))),
        metadata: t.Optional(t.Record(t.String(), t.Unknown())),
      }),
    },
  );
