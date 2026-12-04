import {
  and,
  asc,
  desc,
  eq,
  ilike,
  inArray,
  isNull,
  or,
  sql,
  type SQL,
} from "drizzle-orm";
import type { Tx } from "@/db/client";

import {
  tCourse,
  tCourseBlockProgress,
  tCourseEnrollment,
  tCourseInstructor,
  tCourseLesson,
  tCourseLessonBlock,
  tCourseLessonProgress,
} from "@/db/schemas";

const courseTable = tCourse;
const enrollmentTable = tCourseEnrollment;
const instructorTable = tCourseInstructor;
const lessonTable = tCourseLesson;
const blockTable = tCourseLessonBlock;
const lessonProgressTable = tCourseLessonProgress;
const blockProgressTable = tCourseBlockProgress;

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
}

export function buildInstructorsSql() {
  return sql<
    {
      membershipId: string;
      displayName: string | null;
      isPrimary: boolean;
      canEdit: boolean;
    }[]
  >`coalesce((
    select json_agg(
      json_build_object(
        'membershipId', course_instructor.membership_id,
        'displayName', member_profile.display_name,
        'isPrimary', course_instructor.is_primary,
        'canEdit', course_instructor.can_edit
      )
      order by course_instructor.is_primary desc, member_profile.display_name
    )
    from learning.t_course_instructor course_instructor
    left join tenant.t_tenant_member_profile member_profile
      on member_profile.membership_id = course_instructor.membership_id
    where course_instructor.course_id = ${OUTER_COURSE_ID}
      and course_instructor.effective_end_date is null
  ), '[]'::json)`;
}

export class CoursesRepository {
  constructor(private readonly tx: Tx) {}

  /** Courses the member is enrolled in; students only see PUBLISHED courses. */
  enrolledCourses(tenantId: string, membershipId: string) {
    return this.tx
      .select({
        ...courseCardFields,
        enrollmentId: enrollmentTable.id,
        enrollmentStatus: enrollmentTable.status,
        enrolledAt: enrollmentTable.enrolledAt,
        dueDate: enrollmentTable.dueDate,
        lastAccessedAt: enrollmentTable.lastAccessedAt,
        completedAt: enrollmentTable.completedAt,
        progressPercent: enrollmentTable.progressPercent,
        completedLessons: enrollmentTable.completedLessons,
        totalLessons: enrollmentTable.totalLessons,
      })
      .from(enrollmentTable)
      .innerJoin(
        courseTable,
        and(
          eq(courseTable.tenantId, enrollmentTable.tenantId),
          eq(courseTable.id, enrollmentTable.courseId),
        ),
      )
      .where(
        and(
          eq(enrollmentTable.tenantId, tenantId),
          eq(enrollmentTable.membershipId, membershipId),
          isNull(enrollmentTable.effectiveEndDate),
          isNull(courseTable.effectiveEndDate),
          eq(courseTable.status, "PUBLISHED"),
        ),
      )
      .orderBy(
        sql`${enrollmentTable.lastAccessedAt} desc nulls last`,
        desc(enrollmentTable.enrolledAt),
      );
  }

  /** Courses the member teaches across non-deleted statuses. */
  taughtCourses(tenantId: string, membershipId: string) {
    return this.tx
      .select({
        ...courseCardFields,
        isPrimary: instructorTable.isPrimary,
        canEdit: instructorTable.canEdit,
        lessonCount: buildLessonCountSql(),
        enrolledCount: buildEnrolledCountSql(),
      })
      .from(instructorTable)
      .innerJoin(
        courseTable,
        and(
          eq(courseTable.tenantId, instructorTable.tenantId),
          eq(courseTable.id, instructorTable.courseId),
        ),
      )
      .where(
        and(
          eq(instructorTable.tenantId, tenantId),
          eq(instructorTable.membershipId, membershipId),
          isNull(instructorTable.effectiveEndDate),
          isNull(courseTable.effectiveEndDate),
        ),
      )
      .orderBy(asc(courseTable.title));
  }

  /** Paginated course datatable for admins and scoped instructors. */
  async list(tenantId: string, filter: CourseListFilter) {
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
      filter.taughtByMembershipId
        ? sql`exists (
            select 1
            from learning.t_course_instructor taught_instructor
            where taught_instructor.course_id = ${OUTER_COURSE_ID}
              and taught_instructor.membership_id = ${filter.taughtByMembershipId}
              and taught_instructor.effective_end_date is null
          )`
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
          lessonCount: buildLessonCountSql(),
          enrolledCount: buildEnrolledCountSql(),
          instructors: buildInstructorsSql(),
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

  async activeEnrollment(
    tenantId: string,
    courseId: string,
    membershipId: string,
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
          eq(enrollmentTable.courseId, courseId),
          eq(enrollmentTable.membershipId, membershipId),
          isNull(enrollmentTable.effectiveEndDate),
        ),
      );

    return enrollmentRow ?? null;
  }

  /** Ordered lessons for a course; pass `publishedOnly = true` to hide drafts from students. */
  lessons(tenantId: string, courseId: string, publishedOnly: boolean) {
    return this.tx
      .select({
        id: lessonTable.id,
        title: lessonTable.title,
        description: lessonTable.description,
        sortOrder: lessonTable.sortOrder,
        status: lessonTable.status,
        isPreview: lessonTable.isPreview,
        estimatedMinutes: lessonTable.estimatedMinutes,
      })
      .from(lessonTable)
      .where(
        and(
          eq(lessonTable.tenantId, tenantId),
          eq(lessonTable.courseId, courseId),
          isNull(lessonTable.effectiveEndDate),
          publishedOnly ? eq(lessonTable.status, "PUBLISHED") : undefined,
        ),
      )
      .orderBy(
        asc(lessonTable.sortOrder),
        asc(lessonTable.createdAt),
        asc(lessonTable.id),
      );
  }

  /** Single lesson within a course; pass `publishedOnly = true` to hide drafts from students. */
  async lessonById(
    tenantId: string,
    courseId: string,
    lessonId: string,
    publishedOnly: boolean,
  ) {
    const [lessonRow] = await this.tx
      .select({
        id: lessonTable.id,
        courseId: lessonTable.courseId,
        title: lessonTable.title,
        description: lessonTable.description,
        sortOrder: lessonTable.sortOrder,
        status: lessonTable.status,
        isPreview: lessonTable.isPreview,
        estimatedMinutes: lessonTable.estimatedMinutes,
        createdAt: lessonTable.createdAt,
        updatedAt: lessonTable.updatedAt,
      })
      .from(lessonTable)
      .where(
        and(
          eq(lessonTable.tenantId, tenantId),
          eq(lessonTable.courseId, courseId),
          eq(lessonTable.id, lessonId),
          isNull(lessonTable.effectiveEndDate),
          publishedOnly ? eq(lessonTable.status, "PUBLISHED") : undefined,
        ),
      );

    return lessonRow ?? null;
  }

  /** Full block payloads (content, URLs, config) for a single lesson. */
  lessonBlocks(tenantId: string, lessonId: string) {
    return this.tx
      .select()
      .from(blockTable)
      .where(
        and(
          eq(blockTable.tenantId, tenantId),
          eq(blockTable.lessonId, lessonId),
          isNull(blockTable.effectiveEndDate),
        ),
      )
      .orderBy(
        asc(blockTable.sortOrder),
        asc(blockTable.createdAt),
        asc(blockTable.id),
      );
  }

  /** Lightweight block outline metadata without content bodies or asset URLs. */
  blockOutlines(tenantId: string, lessonIds: string[]) {
    if (lessonIds.length === 0) return Promise.resolve([]);

    return this.tx
      .select({
        id: blockTable.id,
        lessonId: blockTable.lessonId,
        blockType: blockTable.blockType,
        title: blockTable.title,
        sortOrder: blockTable.sortOrder,
        isRequired: blockTable.isRequired,
        durationSeconds: blockTable.durationSeconds,
      })
      .from(blockTable)
      .where(
        and(
          eq(blockTable.tenantId, tenantId),
          inArray(blockTable.lessonId, lessonIds),
          isNull(blockTable.effectiveEndDate),
        ),
      )
      .orderBy(
        asc(blockTable.sortOrder),
        asc(blockTable.createdAt),
        asc(blockTable.id),
      );
  }

  lessonProgress(tenantId: string, enrollmentId: string) {
    return this.tx
      .select({
        lessonId: lessonProgressTable.lessonId,
        status: lessonProgressTable.status,
        progressPercent: lessonProgressTable.progressPercent,
        completedBlocks: lessonProgressTable.completedBlocks,
        requiredBlocks: lessonProgressTable.requiredBlocks,
        timeSpentSeconds: lessonProgressTable.timeSpentSeconds,
        completedAt: lessonProgressTable.completedAt,
      })
      .from(lessonProgressTable)
      .where(
        and(
          eq(lessonProgressTable.tenantId, tenantId),
          eq(lessonProgressTable.enrollmentId, enrollmentId),
        ),
      );
  }

  blockProgress(tenantId: string, enrollmentId: string) {
    return this.tx
      .select({
        blockId: blockProgressTable.blockId,
        status: blockProgressTable.status,
        lastPositionSeconds: blockProgressTable.lastPositionSeconds,
      })
      .from(blockProgressTable)
      .where(
        and(
          eq(blockProgressTable.tenantId, tenantId),
          eq(blockProgressTable.enrollmentId, enrollmentId),
        ),
      );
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
