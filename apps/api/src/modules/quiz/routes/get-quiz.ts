import { Elysia, status, t } from "elysia";
import { session } from "@/plugins/session";
import { quizService } from "../services";

function normalizePermissions(permissions: unknown): string[] {
  if (!Array.isArray(permissions)) return [];
  return permissions.filter((p): p is string => typeof p === "string");
}

export const getQuizRoute = new Elysia({ name: "courses.get-quiz" })
  .use(session)
  .get(
    "/courses/:courseId/lessons/:lessonId/quizzes/:quizId",
    async ({ scope, tenantId, member, permissions, params }) => {
      const quiz = await scope((tx) =>
        quizService(tx).getQuiz(
          {
            tenantId,
            membershipId: member.id,
            permissions: normalizePermissions(permissions),
          },
          {
            courseId: params.courseId,
            lessonId: params.lessonId,
            quizId: params.quizId,
          },
        ),
      );

      if (!quiz) {
        return status(404, { error: "QUIZ_NOT_FOUND" });
      }

      return status(200, quiz);
    },
    {
      params: t.Object({
        courseId: t.String({ format: "uuid" }),
        lessonId: t.String({ format: "uuid" }),
        quizId: t.String({ format: "uuid" }),
      }),
    },
  );
