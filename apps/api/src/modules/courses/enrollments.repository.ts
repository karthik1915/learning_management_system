import {
  and,
  asc,
  desc,
  eq,
  ilike,
  isNull,
  or,
  sql,
  type SQL,
} from "drizzle-orm";

import { AppTx } from "@/db/app-client";
import { tCourseEnrollment } from "@/db/schemas/learning";
import { tTenantMembership, tTenantMemberProfile } from "@/db/schemas/tenant";
import { user } from "@/db/schemas/auth";

export interface EnrollmentListFilter {
  q?: string;
  status?: string;
  page?: number;
  limit?: number;
}

export interface CreateEnrollmentInput {
  tenantId: string;
  courseId: string;
  membershipId: string;
  actorUserId: string;
  source?: "ADMIN" | "SELF" | "BATCH";
  dueDate?: string | null;
}

const userTable = user;

const tenantMembershipTable = tTenantMembership;
const courseEnrollmentTable = tCourseEnrollment;
const tenantMemberProfileTable = tTenantMemberProfile;

export class EnrollmentsRepository {
  constructor(private readonly tx: AppTx) {}

  async findCurrentEnrollment(
    tenantId: string,
    courseId: string,
    membershipId: string,
  ) {
    const [row] = await this.tx
      .select({
        enrollmentId: tCourseEnrollment.id,
        enrollmentStatus: tCourseEnrollment.status,
        enrolledAt: tCourseEnrollment.enrolledAt,
      })
      .from(tCourseEnrollment)
      .where(
        and(
          eq(tCourseEnrollment.tenantId, tenantId),
          eq(tCourseEnrollment.courseId, courseId),
          eq(tCourseEnrollment.membershipId, membershipId),
          isNull(tCourseEnrollment.effectiveEndDate),
        ),
      )
      .limit(1);

    return row ?? null;
  }

  async list(
    tenantId: string,
    courseId: string,
    filter: EnrollmentListFilter = {},
  ) {
    const page = Math.max(1, filter.page ?? 1);
    const limit = Math.min(100, Math.max(1, filter.limit ?? 20));
    const searchPattern = filter.q?.trim() ? `%${filter.q.trim()}%` : undefined;

    const whereCondition: SQL | undefined = and(
      eq(courseEnrollmentTable.tenantId, tenantId),
      eq(courseEnrollmentTable.courseId, courseId),
      isNull(courseEnrollmentTable.effectiveEndDate),
      filter.status
        ? eq(courseEnrollmentTable.status, filter.status)
        : undefined,
      searchPattern
        ? or(
            ilike(tenantMemberProfileTable.displayName, searchPattern),
            ilike(tenantMemberProfileTable.admissionNo, searchPattern),
            ilike(userTable.email, searchPattern),
            ilike(userTable.name, searchPattern),
          )
        : undefined,
    );

    const [rows, [{ totalCount }]] = await Promise.all([
      this.tx
        .select({
          enrollmentId: courseEnrollmentTable.id,
          membershipId: courseEnrollmentTable.membershipId,
          status: courseEnrollmentTable.status,
          enrolledAt: courseEnrollmentTable.enrolledAt,
          dueDate: courseEnrollmentTable.dueDate,
          startedAt: courseEnrollmentTable.startedAt,
          lastAccessedAt: courseEnrollmentTable.lastAccessedAt,
          completedAt: courseEnrollmentTable.completedAt,
          progressPercent: courseEnrollmentTable.progressPercent,
          completedLessons: courseEnrollmentTable.completedLessons,
          totalLessons: courseEnrollmentTable.totalLessons,
          displayName: tenantMemberProfileTable.displayName,
          admissionNo: tenantMemberProfileTable.admissionNo,
          avatarUrl: tenantMemberProfileTable.avatarUrl,
          email: userTable.email,
        })
        .from(courseEnrollmentTable)
        .innerJoin(
          tenantMembershipTable,
          and(
            eq(tenantMembershipTable.id, courseEnrollmentTable.membershipId),
            eq(tenantMembershipTable.tenantId, courseEnrollmentTable.tenantId),
          ),
        )
        .innerJoin(userTable, eq(userTable.id, tenantMembershipTable.userId))
        .leftJoin(
          tenantMemberProfileTable,
          eq(
            tenantMemberProfileTable.membershipId,
            courseEnrollmentTable.membershipId,
          ),
        )
        .where(whereCondition)
        .orderBy(
          desc(courseEnrollmentTable.enrolledAt),
          asc(courseEnrollmentTable.id),
        )
        .limit(limit)
        .offset((page - 1) * limit),
      this.tx
        .select({ totalCount: sql<number>`count(*)::int` })
        .from(courseEnrollmentTable)
        .innerJoin(
          tenantMembershipTable,
          and(
            eq(tenantMembershipTable.id, courseEnrollmentTable.membershipId),
            eq(tenantMembershipTable.tenantId, courseEnrollmentTable.tenantId),
          ),
        )
        .innerJoin(userTable, eq(userTable.id, tenantMembershipTable.userId))
        .leftJoin(
          tenantMemberProfileTable,
          eq(
            tenantMemberProfileTable.membershipId,
            courseEnrollmentTable.membershipId,
          ),
        )
        .where(whereCondition),
    ]);

    return {
      data: rows,
      meta: {
        page,
        limit,
        total: totalCount,
        totalPages: Math.max(1, Math.ceil(totalCount / limit)),
      },
    };
  }

  async create(input: CreateEnrollmentInput) {
    const [created] = await this.tx
      .insert(tCourseEnrollment)
      .values({
        tenantId: input.tenantId,
        courseId: input.courseId,
        membershipId: input.membershipId,
        status: "ACTIVE",
        source: input.source ?? "ADMIN",
        dueDate: input.dueDate ?? null,
        createdBy: input.actorUserId,
        updatedBy: input.actorUserId,
      })
      .onConflictDoNothing({
        target: [tCourseEnrollment.courseId, tCourseEnrollment.membershipId],
        where: isNull(tCourseEnrollment.effectiveEndDate),
      })
      .returning();

    return created ?? null;
  }
}
