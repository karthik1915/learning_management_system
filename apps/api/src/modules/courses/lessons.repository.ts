import { and, asc, eq, inArray, isNull, sql } from "drizzle-orm";
import type { AppTx } from "@/db/app-client";
import {
  tCourseBlockProgress,
  tCourseLesson,
  tCourseLessonBlock,
  tCourseLessonProgress,
} from "@/db/schemas";

import { LessonBlockType, ResourceProvider } from "@lms/types/courses";

const lessonTable = tCourseLesson;
const blockTable = tCourseLessonBlock;
const lessonProgressTable = tCourseLessonProgress;
const blockProgressTable = tCourseBlockProgress;

export type InsertLessonInput = {
  tenantId: string;
  courseId: string;
  title: string;
  description?: string | null;
  sortOrder: number;
  status?: "DRAFT" | "PUBLISHED";
  isPreview?: boolean;
  estimatedMinutes?: number | null;
  createdBy?: string | null;
};

export type InsertLessonBlockInput = {
  tenantId: string;
  lessonId: string;
  blockType: LessonBlockType;
  title?: string | null;
  bodyMarkdown?: string | null;
  resourceProvider?: ResourceProvider | null;
  resourceUrl?: string | null;
  resourceName?: string | null;
  mimeType?: string | null;
  sizeBytes?: number | null;
  durationSeconds?: number | null;
  refId?: string | null;
  config?: Record<string, unknown>;
  sortOrder: number;
  isRequired?: boolean;
  createdBy?: string | null;
};

export type UpdateLessonInput = {
  tenantId: string;
  courseId: string;
  lessonId: string;
  updatedBy: string;
  title: string;
  description: string | null;
};

export type UpdateLessonBlockInput = {
  tenantId: string;
  courseId: string;
  lessonId: string;
  blockId: string;
  updatedBy: string;
  patch: {
    blockType?: LessonBlockType;
    title?: string | null;
    bodyMarkdown?: string | null;
    resourceProvider?: ResourceProvider | null;
    resourceUrl?: string | null;
    resourceName?: string | null;
    mimeType?: string | null;
    sizeBytes?: number | null;
    durationSeconds?: number | null;
    refId?: string | null;
    config?: Record<string, unknown>;
    isRequired?: boolean;
  };
};

export class LessonsRepository {
  constructor(private readonly tx: AppTx) {}

  /** Ordered lessons for a course; pass `publishedOnly = true` to hide drafts from students. */
  listByCourse(tenantId: string, courseId: string, publishedOnly: boolean) {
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
  async findById(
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

  async findBlockById(tenantId: string, lessonId: string, blockId: string) {
    const [blockRow] = await this.tx
      .select()
      .from(blockTable)
      .where(
        and(
          eq(blockTable.tenantId, tenantId),
          eq(blockTable.lessonId, lessonId),
          eq(blockTable.id, blockId),
          isNull(blockTable.effectiveEndDate),
        ),
      );

    return blockRow ?? null;
  }

  /** Full block payloads (content, URLs, config) for a single lesson. */
  blocksByLesson(tenantId: string, lessonId: string) {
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

  /** Returns the next 1-based sort order inside the course for active lessons. */
  async nextSortOrder(tenantId: string, courseId: string): Promise<number> {
    const [row] = await this.tx
      .select({
        maxOrder: sql<number>`coalesce(max(${lessonTable.sortOrder}), 0)::int`,
      })
      .from(lessonTable)
      .where(
        and(
          eq(lessonTable.tenantId, tenantId),
          eq(lessonTable.courseId, courseId),
          isNull(lessonTable.effectiveEndDate),
        ),
      );

    return (row?.maxOrder ?? 0) + 1;
  }

  async insertLesson(input: InsertLessonInput) {
    const [createdLesson] = await this.tx
      .insert(lessonTable)
      .values({
        tenantId: input.tenantId,
        courseId: input.courseId,
        title: input.title,
        description: input.description ?? null,
        sortOrder: input.sortOrder,
        status: input.status ?? "DRAFT",
        isPreview: input.isPreview ?? false,
        estimatedMinutes: input.estimatedMinutes ?? null,
        createdBy: input.createdBy ?? null,
      })
      .returning({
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
      });

    return createdLesson;
  }

  async updateLesson(input: UpdateLessonInput) {
    const [updated] = await this.tx
      .update(tCourseLesson)
      .set({
        title: input.title,
        description: input.description,
        updatedAt: new Date(),
        updatedBy: input.updatedBy,
      })
      .where(
        and(
          eq(tCourseLesson.tenantId, input.tenantId),
          eq(tCourseLesson.courseId, input.courseId),
          eq(tCourseLesson.id, input.lessonId),
          isNull(tCourseLesson.effectiveEndDate),
        ),
      )
      .returning();

    return updated ?? null;
  }

  /** Returns the next 1-based sort order inside a lesson for active blocks. */
    async nextBlockSortOrder(tenantId: string, lessonId: string): Promise<number> {
      const [row] = await this.tx
        .select({
          maxOrder: sql<number>`coalesce(max(${blockTable.sortOrder}), 0)::int`,
        })
        .from(blockTable)
        .where(
          and(
            eq(blockTable.tenantId, tenantId),
            eq(blockTable.lessonId, lessonId),
            isNull(blockTable.effectiveEndDate),
          ),
        );

      return (row?.maxOrder ?? 0) + 1;
    }

    async insertBlock(input: InsertLessonBlockInput) {
      const [created] = await this.tx
        .insert(blockTable)
        .values({
          tenantId: input.tenantId,
          lessonId: input.lessonId,
          blockType: input.blockType,
          title: input.title ?? null,
          bodyMarkdown: input.bodyMarkdown ?? null,
          resourceProvider: input.resourceProvider ?? null,
          resourceUrl: input.resourceUrl ?? null,
          resourceName: input.resourceName ?? null,
          mimeType: input.mimeType ?? null,
          sizeBytes: input.sizeBytes ?? null,
          durationSeconds: input.durationSeconds ?? null,
          refId: input.refId ?? null,
          config: input.config ?? {},
          sortOrder: input.sortOrder,
          isRequired: input.isRequired ?? true,
          createdBy: input.createdBy ?? null,
        })
        .returning();

      return created;
    }


  async updateBlock(input: UpdateLessonBlockInput) {
      const { tenantId, lessonId, blockId, updatedBy, patch } = input;

      const setValues: Partial<typeof blockTable.$inferInsert> = {
        updatedBy,
      };

      if (patch.blockType !== undefined) setValues.blockType = patch.blockType;
      if (patch.title !== undefined) setValues.title = patch.title;
      if (patch.bodyMarkdown !== undefined) setValues.bodyMarkdown = patch.bodyMarkdown;
      if (patch.resourceProvider !== undefined) {
        setValues.resourceProvider = patch.resourceProvider;
      }
      if (patch.resourceUrl !== undefined) setValues.resourceUrl = patch.resourceUrl;
      if (patch.resourceName !== undefined) setValues.resourceName = patch.resourceName;
      if (patch.mimeType !== undefined) setValues.mimeType = patch.mimeType;
      if (patch.sizeBytes !== undefined) setValues.sizeBytes = patch.sizeBytes;
      if (patch.durationSeconds !== undefined) {
        setValues.durationSeconds = patch.durationSeconds;
      }
      if (patch.refId !== undefined) setValues.refId = patch.refId;
      if (patch.config !== undefined) setValues.config = patch.config;
      if (patch.isRequired !== undefined) setValues.isRequired = patch.isRequired;

      const [updated] = await this.tx
        .update(blockTable)
        .set(setValues)
        .where(
          and(
            eq(blockTable.tenantId, tenantId),
            eq(blockTable.lessonId, lessonId),
            eq(blockTable.id, blockId),
            isNull(blockTable.effectiveEndDate),
          ),
        )
        .returning();

      return updated ?? null;
    }
}
