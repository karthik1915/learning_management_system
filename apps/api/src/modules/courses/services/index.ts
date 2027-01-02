import type { AppTx } from "@/db/app-client";

import { CoursesRepository } from "../courses.repository";
import { LessonsRepository } from "../lessons.repository";
import { EnrollmentsRepository } from "../enrollments.repository";
import { CourseProgressRepository } from "../progress.repository";

import { CourseService } from "./course";
import { CourseLessonService } from "./course-lessons";
import { CourseEnrollmentService } from "./course-enrollments";
import { CourseProgressService } from "./course-progress";

export function coursesService(tx: AppTx) {
  const coursesRepo = new CoursesRepository(tx);
  const lessonsRepo = new LessonsRepository(tx);
  const enrollmentsRepo = new EnrollmentsRepository(tx);
  const progressRepo = new CourseProgressRepository(tx);

  return {
    course: new CourseService(coursesRepo),
    lesson: new CourseLessonService(coursesRepo, lessonsRepo),
    enrollment: new CourseEnrollmentService(coursesRepo, enrollmentsRepo),
    progress: new CourseProgressService(
      coursesRepo,
      lessonsRepo,
      enrollmentsRepo,
      progressRepo,
    ),
  };
}

export { CourseService } from "./course";
export { CourseAccessService } from "./course-access";
export { CourseLessonService } from "./course-lessons";
export { CourseEnrollmentService } from "./course-enrollments";
export { CourseProgressService } from "./course-progress";
