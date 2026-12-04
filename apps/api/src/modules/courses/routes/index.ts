// courses/courses.route.ts
import { Elysia } from "elysia";
import { session } from "@/plugins/session";
import { listCoursesRoute } from "./list-course";
import { getCourseRoute } from "./get-course";
import { listCourseLessonsRoute } from "./list-course-lesson";
import { getLessonRoute } from "./get-lesson";
import { createCourseRoute } from "./create-draft";
import { updateCourse } from "./update-course";

export const coursesRouter = new Elysia({ prefix: "/courses" })
  .use(session)
  .use(listCoursesRoute)
  .use(getCourseRoute)
  .use(listCourseLessonsRoute)
  .use(getLessonRoute)
  .use(createCourseRoute)
  .use(updateCourse);
