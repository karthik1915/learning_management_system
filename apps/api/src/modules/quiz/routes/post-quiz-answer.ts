import { Elysia, status, t } from "elysia";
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
  return permissions.filter((p): p is string => typeof p === "string");
}

export const postQuizAnswerRoute = new Elysia({
  name: "courses.post-quiz-answer",
})
  .use(session)
  .post(
    "/:courseId/lessons/:lessonId/quizzes/:quizId/attempts",
    async ({ scope, tenantId, member, permissions, params, body }) => {
      const result = await scope((tx) =>
        quizService(tx).submitAnswer(
          {
            tenantId,
            membershipId: member.id,
            permissions: normalizePermissions(permissions),
          },
          {
            courseId: params.courseId,
            lessonId: params.lessonId,
            quizId: params.quizId,
            selectedOption: body.selectedOption,
          },
        ),
      );

      if (!result) {
        return status(404, { error: "QUIZ_NOT_FOUND" });
      }

      return status(201, result);
    },
    {
      params: t.Object({
        courseId: t.String({ format: "uuid" }),
        lessonId: t.String({ format: "uuid" }),
        quizId: t.String({ format: "uuid" }),
      }),
      body: t.Object({
        selectedOption: optionKeySchema,
      }),
    },
  );
