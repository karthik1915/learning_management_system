import { Elysia } from "elysia";
import { session } from "@/plugins/session";

import { listCoursesRoute } from "./get-course-list";
import { getCourseRoute } from "./get-course";
import { listCourseLessonsRoute } from "./list-course-lesson";
import { getLessonRoute } from "./get-lesson";
import { createCourseRoute } from "./create-draft";
import { updateCourse } from "./update-course";
import { postAddLesson } from "./post-lesson";
import { patchLessonBlock } from "./patch-lesson-block";
import { postLessonBlock } from "./post-lesson-block";
import { patchLesson } from "./patch-lesson";

export const coursesRouter = new Elysia({ prefix: "/courses" })
  .use(session)
  .use(listCoursesRoute)
  .use(getCourseRoute)
  .use(listCourseLessonsRoute)
  .use(getLessonRoute)

  // Course Routes
  .use(createCourseRoute)
  .use(updateCourse)

  // Lesson Routes
  .use(postAddLesson)
  .use(patchLesson)

  // Block Routes
  .use(postLessonBlock)
  .use(patchLessonBlock);
