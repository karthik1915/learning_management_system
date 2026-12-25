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
import type { AppTx } from "@/db/app-client";

import {
  tCourse,
  tCourseEnrollment,
  tCourseInstructor,
} from "@/db/schemas";

const courseTable = tCourse;
const enrollmentTable = tCourseEnrollment;
const instructorTable = tCourseInstructor;

/**
 * Drizzle drops table qualifiers in single-table selects, turning `${courseTable.id}`
 * into an unqualified column inside correlated subqueries. Use this explicit outer reference.
 */
const OUTER_COURSE_ID = sql.raw('"learning"."t_course"."id"');

/** Shared summary fields for course cards and list rows. */
export const courseCardFields = {
  id: courseTable.id,
  slug: courseTable.slug,
  title: courseTable.title,
  summary: courseTable.summary,
  description: courseTable.description,
  thumbnailUrl: courseTable.thumbnailUrl,
  level: courseTable.level,
  status: courseTable.status,
  deliveryMode: courseTable.deliveryMode,
  estimatedMinutes: courseTable.estimatedMinutes,
  metadata: courseTable.metadata,
};

export const COURSE_SORT_COLUMNS = {
  title: courseTable.title,
  status: courseTable.status,
  createdAt: courseTable.createdAt,
  updatedAt: courseTable.updatedAt,
  publishedAt: courseTable.publishedAt,
} as const;

export type CourseSortField = keyof typeof COURSE_SORT_COLUMNS;

export type CourseListFilter = {
  q?: string;
  status?: string;
  sortBy?: CourseSortField;
  order?: "asc" | "desc";
  page?: number;
  limit?: number;
  /** Restricts results to courses taught by this membership (instructor scope). */
  taughtByMembershipId?: string;
};

export type CreateDraftCourseInput = {
  title: string;
  slug: string;
};

export function buildLessonCountSql() {
  return sql<number>`(
    select count(*)::int
    from learning.t_course_lesson lesson_row
    where lesson_row.course_id = ${OUTER_COURSE_ID}
      and lesson_row.effective_end_date is null
  )`;
}

export function buildEnrolledCountSql() {
  return sql<number>`(
    select count(*)::int
    from learning.t_course_enrollment enrollment_row
    where enrollment_row.course_id = ${OUTER_COURSE_ID}
      and enrollment_row.effective_end_date is null
  )`;

}export function buildInstructorsSql(limit = 4) {
  return sql<
    {
      id: string;
      displayName: string | null;
      avatarUrl: string | null;
      isPrimary: boolean;
      canEdit: boolean;
    }[]
  >`coalesce((
    select json_agg(
      json_build_object(
        'id', preview.membership_id,
        'displayName', preview.display_name,
        'avatarUrl', preview.avatar_url,
        'isPrimary', preview.is_primary,
        'canEdit', preview.can_edit
      )
      order by preview.is_primary desc, preview.display_name
    )
    from (
      select
        course_instructor.membership_id,
        member_profile.display_name,
        member_profile.avatar_url,
        course_instructor.is_primary,
        course_instructor.can_edit
      from learning.t_course_instructor course_instructor
      left join tenant.t_tenant_member_profile member_profile
        on member_profile.membership_id = course_instructor.membership_id
      where course_instructor.course_id = ${OUTER_COURSE_ID}
        and course_instructor.effective_end_date is null
      order by course_instructor.is_primary desc, member_profile.display_name
      limit ${limit}
    ) preview
  ), '[]'::json)`;
}


export function buildEnrolledPreviewSql(limit = 4) {
  return sql<
    {
      id: string;
      displayName: string | null;
      avatarUrl: string | null;
    }[]
  >`coalesce((
    select json_agg(
      json_build_object(
        'id', preview.membership_id,
        'displayName', preview.display_name,
        'avatarUrl', preview.avatar_url
      )
      order by preview.enrolled_at desc, preview.display_name
    )
    from (
      select
        enrollment.membership_id,
        member_profile.display_name,
        member_profile.avatar_url,
        enrollment.enrolled_at
      from learning.t_course_enrollment enrollment
      left join tenant.t_tenant_member_profile member_profile
        on member_profile.membership_id = enrollment.membership_id
      where enrollment.course_id = ${OUTER_COURSE_ID}
        and enrollment.effective_end_date is null
      order by enrollment.enrolled_at desc, member_profile.display_name
      limit ${limit}
    ) preview
  ), '[]'::json)`;
}

export class CoursesRepository {
  constructor(private readonly tx: AppTx) {}

  /** Paginated course datatable for admins and scoped instructors. */
  async listTenantCourses(tenantId: string, filter: CourseListFilter) {
    const page = filter.page ?? 1;
    const limit = filter.limit ?? 20;
    const searchPattern = filter.q ? `%${filter.q}%` : undefined;

    const whereCondition: SQL | undefined = and(
      eq(courseTable.tenantId, tenantId),
      isNull(courseTable.effectiveEndDate),
      filter.status ? eq(courseTable.status, filter.status) : undefined,
      searchPattern
        ? or(
            ilike(courseTable.title, searchPattern),
            ilike(courseTable.slug, searchPattern),
          )
        : undefined,
    );

    const sortColumn = COURSE_SORT_COLUMNS[filter.sortBy ?? "updatedAt"];
    const orderDirection =
      filter.order === "asc" ? asc(sortColumn) : desc(sortColumn);

    const [rows, [{ totalCount }]] = await Promise.all([
      this.tx
        .select({
          id: courseTable.id,
          title: courseTable.title,
          slug: courseTable.slug,
          publishedAt: courseTable.publishedAt,
          createdAt: courseTable.createdAt,
          updatedAt: courseTable.updatedAt,

          // returns lesson count
          lessonCount: buildLessonCountSql(),
          // returns total enrollment count for a lesson
          enrolledCount: buildEnrolledCountSql(),
          // returns an obj with name and avatar_url for preview
          enrolledPreview: buildEnrolledPreviewSql(4),
          // returns an obj with name and avatar_url for preview
          instructors: buildInstructorsSql(4),
        })
        .from(courseTable)
        .where(whereCondition)
        .orderBy(orderDirection, asc(courseTable.id))
        .limit(limit)
        .offset((page - 1) * limit),
      this.tx
        .select({ totalCount: sql<number>`count(*)::int` })
        .from(courseTable)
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

  async findById(tenantId: string, courseId: string) {
    const [courseRow] = await this.tx
      .select({
        ...courseCardFields,
        description: courseTable.description,
        isSequentialUnlock: courseTable.isSequentialUnlock,
        publishedAt: courseTable.publishedAt,
        settings: courseTable.settings,
        createdAt: courseTable.createdAt,
        updatedAt: courseTable.updatedAt,
        instructors: buildInstructorsSql(),
      })
      .from(courseTable)
      .where(
        and(
          eq(courseTable.tenantId, tenantId),
          eq(courseTable.id, courseId),
          isNull(courseTable.effectiveEndDate),
        ),
      );

    return courseRow ?? null;
  }

  async instructorLink(
    tenantId: string,
    courseId: string,
    membershipId: string,
  ) {
    const [linkRow] = await this.tx
      .select({
        isPrimary: instructorTable.isPrimary,
        canEdit: instructorTable.canEdit,
      })
      .from(instructorTable)
      .where(
        and(
          eq(instructorTable.tenantId, tenantId),
          eq(instructorTable.courseId, courseId),
          eq(instructorTable.membershipId, membershipId),
          isNull(instructorTable.effectiveEndDate),
        ),
      );

    return linkRow ?? null;
  }

  async listActiveEnrollments(tenantId: string, membershipId: string) {
    return this.tx
      .select({
        enrollmentId: enrollmentTable.id,
        enrollmentStatus: enrollmentTable.status,

        // Dates
        enrolledAt: enrollmentTable.enrolledAt,
        dueDate: enrollmentTable.dueDate,
        startedAt: enrollmentTable.startedAt,
        lastAccessedAt: enrollmentTable.lastAccessedAt,
        completedAt: enrollmentTable.completedAt,

        // Meta data
        progressPercent: enrollmentTable.progressPercent,
        completedLessons: enrollmentTable.completedLessons,
        totalLessons: enrollmentTable.totalLessons,

        // Course fields
        course: {
          title: courseTable.title,
          slug: courseTable.slug,
          description: courseTable.description,
          status: courseTable.status,
          thumbnail_url: courseTable.thumbnailUrl,
          updated_at: courseTable.updatedAt,
        }
      })
      .from(enrollmentTable)
      .innerJoin(
          courseTable,
          and(
            eq(courseTable.id, enrollmentTable.courseId),
            eq(courseTable.tenantId, enrollmentTable.tenantId),
          ),
        )
      .where(
        and(
          eq(enrollmentTable.tenantId, tenantId),
          eq(enrollmentTable.membershipId, membershipId),
          isNull(enrollmentTable.effectiveEndDate),
        ),
      );
  }

  async activeEnrollment(
    tenantId: string,
    membershipId: string,
    courseId: string,
  ) {
    const [enrollmentRow] = await this.tx
      .select({
        id: enrollmentTable.id,
        status: enrollmentTable.status,
        enrolledAt: enrollmentTable.enrolledAt,
        dueDate: enrollmentTable.dueDate,
        startedAt: enrollmentTable.startedAt,
        lastAccessedAt: enrollmentTable.lastAccessedAt,
        completedAt: enrollmentTable.completedAt,
        progressPercent: enrollmentTable.progressPercent,
        completedLessons: enrollmentTable.completedLessons,
        totalLessons: enrollmentTable.totalLessons,
      })
      .from(enrollmentTable)
      .where(
        and(
          eq(enrollmentTable.tenantId, tenantId),
          eq(enrollmentTable.membershipId, membershipId),
          eq(enrollmentTable.courseId, courseId),
          isNull(enrollmentTable.effectiveEndDate),
        ),
      )
      .limit(1);

    return enrollmentRow ?? null;
  }


  async insertCourseTable(input: (typeof courseTable)["$inferInsert"]) {
    const [createdCourse] = await this.tx
      .insert(courseTable)
      .values({
        tenantId: input.tenantId,
        title: input.title,
        slug: input.slug,
        status: "DRAFT",
      })
      .returning({
        id: courseTable.id,
        slug: courseTable.slug,
        title: courseTable.title,
        status: courseTable.status,
      });

    return createdCourse;
  }

  async updateCourseTable(input: (typeof courseTable)["$inferInsert"]) {
    return await this.tx
      .update(courseTable)
      .set({
        title: input.title,
        slug: input.slug,
        summary: input.summary,
        description: input.description,
        level: input.level,
        updatedAt: sql`now()`,
        updatedBy: input.updatedBy,
      })
      .where(
        and(
          eq(courseTable.id, input.id!),
          eq(courseTable.tenantId, input.tenantId),
          isNull(courseTable.effectiveEndDate),
        ),
      )
      .returning({
        id: courseTable.id,
        title: courseTable.title,
        slug: courseTable.slug,
        summary: courseTable.summary,
        description: courseTable.description,
        level: courseTable.level,
        updatedAt: courseTable.updatedAt,
        updatedBy: courseTable.updatedBy,
      });
  }
}
