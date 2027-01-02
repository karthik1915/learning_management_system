import { and, eq, sql } from "drizzle-orm";
import type { AppTx } from "@/db/app-client";
import {
  tCourseBlockProgress,
  tCourseEnrollment,
  tCourseLessonProgress,
} from "@/db/schemas/learning";

const enrollmentTable = tCourseEnrollment;
const lessonProgressTable = tCourseLessonProgress;
const blockProgressTable = tCourseBlockProgress;

type LessonProgressRow = typeof lessonProgressTable.$inferSelect;
type BlockProgressRow = typeof blockProgressTable.$inferSelect;
type EnrollmentRow = typeof enrollmentTable.$inferSelect;

type UpsertLessonProgressValues = {
  tenantId: string;
  enrollmentId: string;
  lessonId: string;
  status: LessonProgressRow["status"];
  progressPercent: number;
  completedBlocks: number;
  requiredBlocks: number;
  timeSpentDeltaSeconds: number;
  markCompleted: boolean;
  now: Date;
};

type UpsertBlockProgressValues = {
  tenantId: string;
  enrollmentId: string;
  lessonId: string;
  blockId: string;
  blockType: BlockProgressRow["blockType"];
  status: BlockProgressRow["status"];
  timeSpentDeltaSeconds: number;
  lastPositionSeconds?: number | null;
  incrementAttempts: number;
  score?: number | null;
  maxScore?: number | null;
  passed?: boolean | null;
  dataPatch: Record<string, unknown>;
  now: Date;
};

type RollupEnrollmentValues = {
  tenantId: string;
  enrollmentId: string;
  totalPublishedLessons: number;
  lastLessonId?: string | null;
  lastBlockId?: string | null;
  now: Date;
};

export class CourseProgressRepository {
  constructor(private readonly tx: AppTx) {}

  async selectCourseProgress(tenantId: string, enrollmentId: string) {
    return this.tx
      .select({
        id: lessonProgressTable.id,
        enrollmentId: lessonProgressTable.enrollmentId,
        lessonId: lessonProgressTable.lessonId,
        status: lessonProgressTable.status,
        progress: lessonProgressTable.progressPercent,
        completedBlocks: lessonProgressTable.completedBlocks,
        requiredBlocks: lessonProgressTable.requiredBlocks,
        timeSpentSeconds: lessonProgressTable.timeSpentSeconds,
        startedAt: lessonProgressTable.startedAt,
        lastAccessedAt: lessonProgressTable.lastAccessedAt,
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

  async selectBlockProgress(
    tenantId: string,
    enrollmentId: string,
    lessonId: string,
    blockId: string,
  ): Promise<BlockProgressRow | null> {
    const [row] = await this.tx
      .select()
      .from(blockProgressTable)
      .where(
        and(
          eq(blockProgressTable.tenantId, tenantId),
          eq(blockProgressTable.enrollmentId, enrollmentId),
          eq(blockProgressTable.lessonId, lessonId),
          eq(blockProgressTable.blockId, blockId),
        ),
      );

    return row ?? null;
  }

  async upsertLessonProgress(
    values: UpsertLessonProgressValues,
  ): Promise<LessonProgressRow> {
    const delta = Math.max(0, values.timeSpentDeltaSeconds);
    const completedAt =
      values.markCompleted || values.status === "COMPLETED" ? values.now : null;

    const [row] = await this.tx
      .insert(lessonProgressTable)
      .values({
        tenantId: values.tenantId,
        enrollmentId: values.enrollmentId,
        lessonId: values.lessonId,
        status: values.status,
        progressPercent: values.progressPercent,
        completedBlocks: values.completedBlocks,
        requiredBlocks: values.requiredBlocks,
        timeSpentSeconds: delta,
        startedAt: values.now,
        lastAccessedAt: values.now,
        completedAt,
      })
      .onConflictDoUpdate({
        target: [
          lessonProgressTable.enrollmentId,
          lessonProgressTable.lessonId,
        ],
        set: {
          status: sql`CASE
            WHEN ${lessonProgressTable.status} = 'COMPLETED' AND ${values.status} = 'IN_PROGRESS'
            THEN 'COMPLETED'
            ELSE ${values.status}
          END`,
          progressPercent: values.progressPercent,
          completedBlocks: values.completedBlocks,
          requiredBlocks: values.requiredBlocks,
          timeSpentSeconds: sql`${lessonProgressTable.timeSpentSeconds} + ${delta}`,
          startedAt: sql`COALESCE(${lessonProgressTable.startedAt}, ${values.now})`,
          lastAccessedAt: values.now,
          completedAt: completedAt
            ? sql`COALESCE(${lessonProgressTable.completedAt}, ${completedAt})`
            : sql`CASE WHEN ${values.status} = 'COMPLETED' THEN COALESCE(${lessonProgressTable.completedAt}, ${values.now}) ELSE ${lessonProgressTable.completedAt} END`,
        },
      })
      .returning();

    return row;
  }

  async upsertBlockProgress(
    values: UpsertBlockProgressValues,
  ): Promise<BlockProgressRow> {
    const delta = Math.max(0, values.timeSpentDeltaSeconds);
    const attemptInc = Math.max(0, values.incrementAttempts);
    const dataPatchJson = JSON.stringify(values.dataPatch);
    const completedAt = values.status === "COMPLETED" ? values.now : null;

    const [row] = await this.tx
      .insert(blockProgressTable)
      .values({
        tenantId: values.tenantId,
        enrollmentId: values.enrollmentId,
        lessonId: values.lessonId,
        blockId: values.blockId,
        blockType: values.blockType,
        status: values.status,
        timeSpentSeconds: delta,
        lastPositionSeconds: values.lastPositionSeconds ?? null,
        attempts: attemptInc,
        score: values.score ?? null,
        maxScore: values.maxScore ?? null,
        passed: values.passed ?? null,
        startedAt: values.now,
        lastAccessedAt: values.now,
        completedAt,
        data: sql`${dataPatchJson}::jsonb`,
      })
      .onConflictDoUpdate({
        target: [blockProgressTable.enrollmentId, blockProgressTable.blockId],
        set: {
          blockType: values.blockType,
          status: sql`CASE
            WHEN ${blockProgressTable.status} = 'COMPLETED' AND ${values.status} = 'IN_PROGRESS'
            THEN 'COMPLETED'
            ELSE ${values.status}
          END`,
          timeSpentSeconds: sql`${blockProgressTable.timeSpentSeconds} + ${delta}`,
          lastPositionSeconds:
            values.lastPositionSeconds !== undefined
              ? values.lastPositionSeconds
              : blockProgressTable.lastPositionSeconds,
          attempts: sql`${blockProgressTable.attempts} + ${attemptInc}`,
          score:
            values.score !== undefined
              ? values.score
              : blockProgressTable.score,
          maxScore:
            values.maxScore !== undefined
              ? values.maxScore
              : blockProgressTable.maxScore,
          passed:
            values.passed !== undefined
              ? values.passed
              : blockProgressTable.passed,
          lastAccessedAt: values.now,
          completedAt: sql`COALESCE(${blockProgressTable.completedAt}, ${completedAt})`,
          data: sql`${blockProgressTable.data} || ${dataPatchJson}::jsonb`,
        },
      })
      .returning();

    return row;
  }

  async rollupLessonProgress(
    tenantId: string,
    enrollmentId: string,
    lessonId: string,
    requiredBlocksCount: number,
    now: Date,
  ): Promise<LessonProgressRow> {
    const [stats] = await this.tx
      .select({
        completedBlocks: sql<number>`count(*) filter (where ${blockProgressTable.status} = 'COMPLETED')::int`,
        timeSpentSeconds: sql<number>`coalesce(sum(${blockProgressTable.timeSpentSeconds}), 0)::int`,
        startedAt: sql<Date | null>`min(${blockProgressTable.startedAt})`,
        completedAt: sql<Date | null>`max(${blockProgressTable.completedAt})`,
      })
      .from(blockProgressTable)
      .where(
        and(
          eq(blockProgressTable.tenantId, tenantId),
          eq(blockProgressTable.enrollmentId, enrollmentId),
          eq(blockProgressTable.lessonId, lessonId),
        ),
      );

    const completedBlocks = stats?.completedBlocks ?? 0;
    const requiredBlocks = Math.max(requiredBlocksCount, completedBlocks, 0);
    const progressPercent =
      requiredBlocks === 0
        ? 0
        : Math.min(100, Math.round((completedBlocks / requiredBlocks) * 100));
    const isCompleted = requiredBlocks > 0 && completedBlocks >= requiredBlocks;
    const status: LessonProgressRow["status"] = isCompleted
      ? "COMPLETED"
      : completedBlocks > 0 || (stats?.timeSpentSeconds ?? 0) > 0
        ? "IN_PROGRESS"
        : "NOT_STARTED";

    const [row] = await this.tx
      .insert(lessonProgressTable)
      .values({
        tenantId,
        enrollmentId,
        lessonId,
        status,
        progressPercent,
        completedBlocks,
        requiredBlocks,
        timeSpentSeconds: stats?.timeSpentSeconds ?? 0,
        startedAt: stats?.startedAt ?? now,
        lastAccessedAt: now,
        completedAt: isCompleted ? (stats?.completedAt ?? now) : null,
      })
      .onConflictDoUpdate({
        target: [
          lessonProgressTable.enrollmentId,
          lessonProgressTable.lessonId,
        ],
        set: {
          status,
          progressPercent,
          completedBlocks,
          requiredBlocks,
          timeSpentSeconds: stats?.timeSpentSeconds ?? 0,
          startedAt: sql`COALESCE(${lessonProgressTable.startedAt}, ${stats?.startedAt ?? now})`,
          lastAccessedAt: now,
          completedAt: isCompleted
            ? sql`COALESCE(${lessonProgressTable.completedAt}, ${stats?.completedAt ?? now})`
            : null,
        },
      })
      .returning();

    return row;
  }

  async rollupEnrollmentProgress(
    values: RollupEnrollmentValues,
  ): Promise<EnrollmentRow | null> {
    const [stats] = await this.tx
      .select({
        completedLessons: sql<number>`count(*) filter (where ${lessonProgressTable.status} = 'COMPLETED')::int`,
        startedAt: sql<Date | null>`min(${lessonProgressTable.startedAt})`,
      })
      .from(lessonProgressTable)
      .where(
        and(
          eq(lessonProgressTable.tenantId, values.tenantId),
          eq(lessonProgressTable.enrollmentId, values.enrollmentId),
        ),
      );

    const completedLessons = stats?.completedLessons ?? 0;
    const totalLessons = Math.max(
      values.totalPublishedLessons,
      completedLessons,
      0,
    );
    const progressPercent =
      totalLessons === 0
        ? 0
        : Number(((completedLessons / totalLessons) * 100).toFixed(2));
    const isCompleted = totalLessons > 0 && completedLessons >= totalLessons;

    const [updated] = await this.tx
      .update(enrollmentTable)
      .set({
        progressPercent,
        completedLessons,
        totalLessons,
        status: isCompleted ? "COMPLETED" : undefined,
        startedAt: sql`COALESCE(${enrollmentTable.startedAt}, ${stats?.startedAt ?? values.now})`,
        lastAccessedAt: values.now,
        completedAt: isCompleted
          ? sql`COALESCE(${enrollmentTable.completedAt}, ${values.now})`
          : null,
      })
      .where(
        and(
          eq(enrollmentTable.tenantId, values.tenantId),
          eq(enrollmentTable.id, values.enrollmentId),
        ),
      )
      .returning();

    return updated ?? null;
  }
}
