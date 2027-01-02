import { Elysia } from "elysia";

import { getCourseProgressRoute } from "./get-course-progress.route";
import { startCourseRoute } from "./start-course.route";
import { startLessonRoute } from "./start-lesson.route";
import { completeLessonRoute } from "./complete-lesson.route";
import { completeCourseRoute } from "./complete-course.route";

export const courseProgressRoutes = new Elysia({
  name: "courses.progress",
})
  .use(getCourseProgressRoute)
  .use(startCourseRoute)
  .use(startLessonRoute)
  .use(completeLessonRoute)
  .use(completeCourseRoute);
