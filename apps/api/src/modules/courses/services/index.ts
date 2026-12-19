import type { AppTx } from "@/db/app-client";

import { CoursesRepository } from "../courses.repository";
import { LessonsRepository } from "../lessons.repository";

import { CourseService } from "./course";
import { CourseLessonService } from "./course-lessons";

export function coursesService(tx: AppTx) {
  const coursesRepo = new CoursesRepository(tx);
  const lessonsRepo = new LessonsRepository(tx);

  return {
    course: new CourseService(coursesRepo),
    lesson: new CourseLessonService(coursesRepo, lessonsRepo),
  };
}

export { CourseService } from "./course";
export { CourseLessonService } from "./course-lessons";
export { CourseAccessService } from "./course-access";
