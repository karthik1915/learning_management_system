import { Elysia } from "elysia";
import { session } from "@/plugins/session";

import { getCoursesList } from "./get-course-list";
import { getCourseRoute } from "./get-course";
import { listCourseLessonsRoute } from "./get-course-lessons-list";
import { getLessonRoute } from "./get-lesson";
import { createCourseRoute } from "./create-draft";
import { updateCourse } from "./update-course";
import { postAddLesson } from "./post-lesson";
import { patchLessonBlock } from "./patch-lesson-block";
import { postLessonBlock } from "./post-lesson-block";
import { patchLesson } from "./patch-lesson";
import { getCourseEnrollmentsRoute } from "./get-course-enrollments";
import { postEnrollStudent } from "./post-enroll-student";

import { courseProgressRoutes } from "./progress";

export const coursesRouter = new Elysia({ prefix: "/courses" })
  .use(session)
  .use(getCourseRoute)
  .use(getCoursesList)
  .use(listCourseLessonsRoute)
  .use(getLessonRoute)

  // Course Routes
  .use(createCourseRoute)
  .use(updateCourse)

  // Lesson Routes
  .use(postAddLesson)
  .use(patchLesson)

  // Progress Routes
  .use(courseProgressRoutes)

  // Enrollment Routes
  .use(getCourseEnrollmentsRoute)
  .use(postEnrollStudent)

  // Block Routes
  .use(postLessonBlock)
  .use(patchLessonBlock);
