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

  /** /courses datatable. Admin sees every course; an instructor only the courses they teach. */
  list(viewer: Viewer, filter: CourseListFilter) {
    return this.repo.list(viewer.tenantId, {
      ...filter,
      taughtByMembershipId: isAdmin(viewer) ? undefined : viewer.membershipId,
    });
  }

  /** /courses/:courseId — Course metadata & viewer state. Returns null (-> 404) if hidden. */
  async detail(v: Viewer, courseId: string) {
    const resolved = await this.access.resolveAccess(v, courseId);
    if (!resolved) return null;

    return {
      course: resolved.course,
      viewer: resolved.viewer,
    };
  }

  /** /me/courses — Strictly the caller's own courses, as a student and/or instructor. */
  async me(v: Viewer) {
    const [enrolled, taught] = await Promise.all([
      this.repo.enrolledCourses(v.tenantId, v.membershipId),
      this.repo.taughtCourses(v.tenantId, v.membershipId),
    ]);

    return [
      ...taught.map(
        ({ isPrimary, canEdit, lessonCount, enrolledCount, ...course }) => ({
          relation: "INSTRUCTOR" as const,
          course,
          teaching: { isPrimary, canEdit, lessonCount, enrolledCount },
        }),
      ),
      ...enrolled.map(
        ({
          enrollmentId,
          enrollmentStatus,
          enrolledAt,
          dueDate,
          lastAccessedAt,
          completedAt,
          progressPercent,
          completedLessons,
          totalLessons,
          ...course
        }) => ({
          relation: "STUDENT" as const,
          course,
          enrollment: {
            id: enrollmentId,
            status: enrollmentStatus,
            enrolledAt,
            dueDate,
            lastAccessedAt,
            completedAt,
            progressPercent,
            completedLessons,
            totalLessons,
          },
        }),
      ),
    ];
  }

  // PUT "/courses/create-draft"
  // Creates a new draft course with the given title and slug, and returns the created course.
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
