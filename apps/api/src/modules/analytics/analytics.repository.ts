import { and, count, desc, eq, isNull } from "drizzle-orm";

import type { AppTx } from "@/db/app-client";
import { tCourse, tCourseEnrollment } from "@/db/schemas/learning";
import { tTenantMembership } from "@/db/schemas/tenant";

export interface AdminDashboardCounts {
  totalMembers: number;
  activeCourses: number;
  activeEnrollments: number;
}

export interface StudentEnrollmentRow {
  enrollmentId: string;
  courseId: string;
  title: string;
  thumbnailUrl: string | null;
  status: string;
  progressPercent: number;
  completedLessons: number;
  totalLessons: number;
  lastAccessedAt: Date | null;
}

export class AnalyticsRepository {
  constructor(private readonly tx: AppTx) {}

  async getAdminDashboardCounts(
    tenantId: string,
  ): Promise<AdminDashboardCounts> {
    const [memberRow] = await this.tx
      .select({ value: count() })
      .from(tTenantMembership)
      .where(
        and(
          eq(tTenantMembership.tenantId, tenantId),
          isNull(tTenantMembership.effectiveEndDate),
        ),
      );

    const [courseRow] = await this.tx
      .select({ value: count() })
      .from(tCourse)
      .where(
        and(
          eq(tCourse.tenantId, tenantId),
          eq(tCourse.status, "PUBLISHED"),
          isNull(tCourse.effectiveEndDate),
        ),
      );

    const [enrollmentRow] = await this.tx
      .select({ value: count() })
      .from(tCourseEnrollment)
      .where(
        and(
          eq(tCourseEnrollment.tenantId, tenantId),
          eq(tCourseEnrollment.status, "ACTIVE"),
          isNull(tCourseEnrollment.effectiveEndDate),
        ),
      );

    return {
      totalMembers: Number(memberRow?.value ?? 0),
      activeCourses: Number(courseRow?.value ?? 0),
      activeEnrollments: Number(enrollmentRow?.value ?? 0),
    };
  }

  async listStudentEnrollments(
    tenantId: string,
    membershipId: string,
  ): Promise<StudentEnrollmentRow[]> {
    return this.tx
      .select({
        enrollmentId: tCourseEnrollment.id,
        courseId: tCourseEnrollment.courseId,
        title: tCourse.title,
        thumbnailUrl: tCourse.thumbnailUrl,
        status: tCourseEnrollment.status,
        progressPercent: tCourseEnrollment.progressPercent,
        completedLessons: tCourseEnrollment.completedLessons,
        totalLessons: tCourseEnrollment.totalLessons,
        lastAccessedAt: tCourseEnrollment.lastAccessedAt,
      })
      .from(tCourseEnrollment)
      .innerJoin(
        tCourse,
        and(
          eq(tCourse.tenantId, tCourseEnrollment.tenantId),
          eq(tCourse.id, tCourseEnrollment.courseId),
        ),
      )
      .where(
        and(
          eq(tCourseEnrollment.tenantId, tenantId),
          eq(tCourseEnrollment.membershipId, membershipId),
          isNull(tCourseEnrollment.effectiveEndDate),
        ),
      )
      .orderBy(
        desc(tCourseEnrollment.lastAccessedAt),
        desc(tCourseEnrollment.enrolledAt),
      );
  }
}

export function analyticsRepository(tx: AppTx) {
  return new AnalyticsRepository(tx);
}
