import Elysia from "elysia";
import { getQuizRoute } from "./get-quiz";
import { postLessonQuizRoute } from "./post-lesson-quiz";
import { postQuizAnswerRoute } from "./post-quiz-answer";
import { patchLessonQuizRoute } from "./patch-lesson-quiz";

export const quizRouter = new Elysia()
  .use(getQuizRoute)
  .use(postLessonQuizRoute)
  .use(postQuizAnswerRoute)
  .use(patchLessonQuizRoute);
