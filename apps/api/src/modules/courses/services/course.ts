// courses/services/course.service.ts
import { Viewer } from "@/types/course";
import type {
  CourseListFilter,
  CoursesRepository,
  CreateDraftCourseInput,
} from "../courses.repository";

import { CourseAccessService, isAdmin } from "./course-access";

export class CourseService {
  private access: CourseAccessService;

  constructor(private repo: CoursesRepository) {
    this.access = new CourseAccessService(this.repo);
  }

  /** - Path: /courses
   *  - Returns: All tenant courses and metadata */
  listAllCourses(tenantId: string, filters: CourseListFilter) {
    return this.repo.listTenantCourses(tenantId, filters);
  }

  /** - Path: /me/courses
   *  - Returns: Course metadata & viewer state */
  listStudentCourses(
    tenantId: string,
    studentId: string,
    filters: CourseListFilter,
  ) {}

  /** - Path: /courses/:courseId
   *  - Returns: Course metadata & viewer state */
  async courseDetail(v: Viewer, courseId: string) {
    const resolved = await this.access.resolveAccess(v, courseId);
    if (!resolved) return null;

    return {
      course: resolved.course,
      viewer: resolved.viewer,
    };
  }

  /** - Path: /courses/create
   *  - Returns: Course metadata & viewer state */
  async createDraftCourse(viewer: Viewer, input: CreateDraftCourseInput) {
    const { title, slug } = input;
    const insertedCourse = await this.repo.insertCourseTable({
      title,
      slug,
      tenantId: viewer.tenantId,
    });

    return insertedCourse;
  }

  // PATCH "/courses/:courseId"
  // Called by Course data edit component card at frontend.
  async updateCourseData(viewer: Viewer, courseId: string, input: any) {
    const { title, slug, summary, description, level } = input;
    const { tenantId, membershipId } = viewer;

    const updatedCourse = await this.repo.updateCourseTable({
      title,
      slug,
      summary,
      description,
      level,

      // Required for the repository to
      // find the course row to update
      id: courseId,
      tenantId,

      // Default Updation Metadata
      updatedBy: membershipId,
      // updatedAt is set to now()
      // in the repository layer
    });

    // Since Updating particular course data will return an array of updated rows, we can return the first element of the array as the updated course data.
    return updatedCourse[0];
  }

  async updateCourseMetadata(viewer: Viewer, courseId: string, input: any) {}
}
