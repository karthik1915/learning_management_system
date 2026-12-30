import type { Viewer } from "@/types/course";
import type {
  CourseListFilter,
  CoursesRepository,
  CreateDraftCourseInput,
} from "../courses.repository";
import { CourseAccessService } from "./course-access";

import { adminCourseListResponseSchema } from "@lms/contracts";
import { logger } from "@/observability/logger";

export type UpdateCourseDataInput = {
  title: string;
  slug: string;
  summary?: string | null;
  description?: string | null;
  level?: string | null;
};

export class CourseService {
  private readonly access: CourseAccessService;

  constructor(private readonly repo: CoursesRepository) {
    this.access = new CourseAccessService(this.repo);
  }

  /** - Path: /courses
   *  - Returns: All tenant courses with metadata */
  async listTenantCourses(tenantId: string, filters: CourseListFilter) {
    const data = await this.repo.findAll(tenantId, filters);

    // Parse the data from DB
    const parsed = adminCourseListResponseSchema.safeParse({
      items: data.items.map((row) => ({
        ...row,
        publishedAt: row.publishedAt ? row.publishedAt.toISOString() : null,
        createdAt: row.createdAt.toISOString(),
        updatedAt: row.updatedAt.toISOString(),
      })),
      meta: data.meta,
    });

    if (!parsed.success) {
      logger?.warn(
        { issues: parsed.error.issues, tenantId },
        "Invalid admin course list payload",
      );
      throw new Error("COURSE_LIST_CONTRACT_MISMATCH");
    }

    return parsed.data;
  }

  /** - Path: /me/courses
   *  - Returns: Course metadata & viewer state */
  listStudentCourses(
    tenantId: string,
    studentId: string,
    filters: CourseListFilter,
  ) {
    void tenantId;
    void studentId;
    void filters;
  }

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
    return this.repo.insertCourseTable({
      title: input.title,
      slug: input.slug,
      tenantId: viewer.tenantId,
    });
  }

  // PATCH "/courses/:courseId"
  // Called by Course data edit component card at frontend.
  async updateCourseData(
    viewer: Viewer,
    courseId: string,
    input: UpdateCourseDataInput,
  ) {
    const { title, slug, summary, description, level } = input;
    const { tenantId, membershipId } = viewer;

    const updatedCourse = await this.repo.updateCourseTable({
      id: courseId,
      tenantId,
      title,
      slug,
      summary,
      description,
      level,
      updatedBy: membershipId,
    });

    return updatedCourse[0];
  }

  async updateCourseMetadata(viewer: Viewer, courseId: string, input: unknown) {
    void viewer;
    void courseId;
    void input;
  }
}
