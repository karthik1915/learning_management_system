// courses/courses.service.ts
import type { Tx } from "@/db/client";
import { Viewer } from "@/types/course";

import { CourseService } from "./course";
import { CourseLessonService } from "./course-lessons";

import {
  CourseListFilter,
  CoursesRepository,
  CreateDraftCourseInput,
} from "../courses.repository";

export class CoursesService {
  private readonly courseSvc: CourseService;
  private readonly lessonsSvc: CourseLessonService;

  constructor(repo: CoursesRepository) {
    this.courseSvc = new CourseService(repo);
    this.lessonsSvc = new CourseLessonService(repo);
  }

  // Course Service functions
  me(viewer: Viewer) {
    return this.courseSvc.me(viewer);
  }
  list(viewer: Viewer, filter: CourseListFilter) {
    return this.courseSvc.list(viewer, filter);
  }
  getCourseDetail(viewer: Viewer, courseId: string) {
    return this.courseSvc.detail(viewer, courseId);
  }

  // Lesson service functions
  // GET
  getCourseLessons(viewer: Viewer, courseId: string) {
    return this.lessonsSvc.list(viewer, courseId);
  }
  getCourseLessonDetail(viewer: Viewer, courseId: string, lessonId: string) {
    return this.lessonsSvc.detail(viewer, courseId, lessonId);
  }

  // PUT - Create a new draft course
  createDraftCourse(viewer: Viewer, input: CreateDraftCourseInput) {
    return this.courseSvc.createDraftCourse(viewer, input);
  }

  // PATCH - Update Course Data at tCourseTable
  updateCourseData({
    courseId,
    viewer,
    input,
  }: {
    courseId: string;
    viewer: Viewer;
    input: any;
  }) {
    return this.courseSvc.updateCourseData(viewer, courseId, input);
  }
}

export const coursesService = (tx: Tx) =>
  new CoursesService(new CoursesRepository(tx));
