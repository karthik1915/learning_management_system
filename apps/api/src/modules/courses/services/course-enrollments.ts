import { CoursesRepository } from "../courses.repository";
import {
  EnrollmentsRepository,
  type EnrollmentListFilter,
} from "../enrollments.repository";
import { CourseAccessService } from "./course-access";

export interface CourseEnrollmentViewer {
  tenantId: string;
  membershipId: string;
  permissions: string[];
}

export interface CourseEnrollmentActor {
  tenantId: string;
  membershipId: string;
  userId: string;
  permissions: string[];
}

export type EnrollStudentResult =
  | { ok: true; data: unknown }
  | { ok: false; code: "COURSE_NOT_FOUND" | "ALREADY_ENROLLED" };

export class CourseEnrollmentService {
  private readonly access: CourseAccessService;

  constructor(
    private readonly coursesRepo: CoursesRepository,
    private readonly enrollmentsRepo: EnrollmentsRepository,
  ) {
    this.access = new CourseAccessService(this.coursesRepo);
  }

  /**
   * Lists active enrollments for a course after verifying tenant existence
   * and caller access. Returns `null` when the course cannot be accessed/found.
   */
  async listEnrollmentsByCourse(
    viewer: CourseEnrollmentViewer,
    courseId: string,
    filter: EnrollmentListFilter = {},
  ) {
    const canAccess = await this.access.resolveAccess(viewer, courseId);
    if (!canAccess) {
      return null;
    }

    return this.enrollmentsRepo.list(viewer.tenantId, courseId, filter);
  }

  async enrollStudent(
    actor: CourseEnrollmentActor,
    courseId: string,
    targetMembershipId: string,
  ): Promise<EnrollStudentResult> {
    const existing = await this.enrollmentsRepo.findCurrentEnrollment(
      actor.tenantId,
      courseId,
      targetMembershipId,
    );
    if (existing) {
      return { ok: false, code: "ALREADY_ENROLLED" };
    }

    const created = await this.enrollmentsRepo.create({
      tenantId: actor.tenantId,
      courseId,
      membershipId: targetMembershipId,
      actorUserId: actor.userId,
      source: "ADMIN",
    });

    if (!created) {
      return { ok: false, code: "ALREADY_ENROLLED" };
    }

    return { ok: true, data: created };
  }
}
