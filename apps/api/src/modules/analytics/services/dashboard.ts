import {
  adminDashboardDtoSchema,
  dashboardResponseSchema,
  studentDashboardDtoSchema,
  type DashboardResponse,
  type StudentDashboardCourse,
} from "@lms/contracts";

import type { AppTx } from "@/db/app-client";
import { AnalyticsRepository } from "../analytics.repository";

export interface DashboardActor {
  tenantId: string;
  membershipId: string;
  roles: Array<{ code: string }>;
}

const ADMIN_ROLE_CODES = new Set(["ADMIN", "OWNER"]);

function toCourseStatus(status: string): StudentDashboardCourse["status"] {
  if (status === "COMPLETED" || status === "DROPPED") {
    return status;
  }
  return "ACTIVE";
}

function roundToOneDecimal(value: number): number {
  return Math.round(value * 10) / 10;
}

export class DashboardService {
  private readonly repo: AnalyticsRepository;

  constructor(tx: AppTx) {
    this.repo = new AnalyticsRepository(tx);
  }

  async overview(actor: DashboardActor): Promise<DashboardResponse> {
    const isAdmin = actor.roles.some((role) => ADMIN_ROLE_CODES.has(role.code));

    if (isAdmin) {
      const counts = await this.repo.getAdminDashboardCounts(actor.tenantId);

      return dashboardResponseSchema.parse(
        adminDashboardDtoSchema.parse({
          role: "ADMIN",
          summary: counts,
        }),
      );
    }

    const rows = await this.repo.listStudentEnrollments(
      actor.tenantId,
      actor.membershipId,
    );

    const courses: StudentDashboardCourse[] = rows.map((row) => ({
      enrollmentId: row.enrollmentId,
      courseId: row.courseId,
      title: row.title,
      thumbnailUrl: row.thumbnailUrl ?? null,
      status: toCourseStatus(row.status),
      progressPercent: row.progressPercent ?? 0,
      completedLessons: row.completedLessons ?? 0,
      totalLessons: row.totalLessons ?? 0,
      lastAccessedAt: row.lastAccessedAt
        ? row.lastAccessedAt.toISOString()
        : null,
    }));

    const enrolledCourses = courses.length;
    const completedCourses = courses.filter(
      (course) => course.status === "COMPLETED",
    ).length;

    const averageProgressPercent =
      enrolledCourses === 0
        ? 0
        : roundToOneDecimal(
            courses.reduce((sum, course) => sum + course.progressPercent, 0) /
              enrolledCourses,
          );

    return dashboardResponseSchema.parse(
      studentDashboardDtoSchema.parse({
        role: "STUDENT",
        summary: {
          enrolledCourses,
          completedCourses,
          averageProgressPercent,
          studyMinutesLast7Days: 0,
        },
        courses,
      }),
    );
  }
}

export function dashboardService(tx: AppTx) {
  return new DashboardService(tx);
}
