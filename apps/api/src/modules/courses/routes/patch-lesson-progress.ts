import Elysia from "elysia";
import { session } from "@/plugins/session";

export const patchLesson = new Elysia({ name: "courses.update-lesson" })
  .use(session)
  .patch("/:courseId/lessons/:lessonId/progress", async () => {});
