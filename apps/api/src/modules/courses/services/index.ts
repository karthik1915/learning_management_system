// courses/courses.service.ts
import type { AppTx } from "@/db/app-client";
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

  listStudentCourses(
    tenantId: string,
    studentId: string,
    filters: CourseListFilter,
  ) {
    return this.courseSvc.listStudentCourses(tenantId, studentId, filters);
  }

  listAllCourses(tenantId: string, filters: CourseListFilter) {
    return this.courseSvc.listAllCourses(tenantId, filters);
  }

  getCourseDetail(viewer: Viewer, courseId: string) {
    return this.courseSvc.courseDetail(viewer, courseId);
  }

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

export const coursesService = (tx: AppTx) =>
  new CoursesService(new CoursesRepository(tx));
