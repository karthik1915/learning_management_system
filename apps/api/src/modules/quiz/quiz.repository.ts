import { and, desc, eq, isNull, sql } from "drizzle-orm";
import {
  courseQuizAttemptsTable,
  courseQuizTable,
  type QuizMetadata,
  type QuizOptionKey,
  type QuizOptionsMap,
  type QuizType,
} from "@/db/schemas/learning";

export type CreateQuizRowInput = {
  tenantId: string;
  quizType: QuizType;
  courseId?: string | null;
  lessonId?: string | null;
  title: string;
  question: string;
  options: QuizOptionsMap;
  correctOption: QuizOptionKey;
  hint?: string | null;
  metadata?: QuizMetadata;
  createdBy?: string | null;
};

export type UpdateQuizRowInput = {
  title?: string;
  question?: string;
  options?: QuizOptionsMap;
  correctOption?: QuizOptionKey;
  hint?: string | null;
  metadata?: QuizMetadata;
};

export class QuizRepository {
  constructor(private readonly tx: any) {}

  async create(input: CreateQuizRowInput) {
    const [created] = await this.tx
      .insert(courseQuizTable)
      .values({
        tenantId: input.tenantId,
        quizType: input.quizType,
        courseId: input.courseId ?? null,
        lessonId: input.lessonId ?? null,
        title: input.title,
        question: input.question,
        options: input.options,
        correctOption: input.correctOption,
        hint: input.hint ?? null,
        metadata: input.metadata ?? {},
        createdBy: input.createdBy ?? null,
      })
      .returning();

    return created;
  }

  async findActiveById(tenantId: string, quizId: string) {
    const [quiz] = await this.tx
      .select()
      .from(courseQuizTable)
      .where(
        and(
          eq(courseQuizTable.tenantId, tenantId),
          eq(courseQuizTable.id, quizId),
          isNull(courseQuizTable.effectiveEndDate),
        ),
      );

    return quiz ?? null;
  }

  async getAttemptSummary(
    tenantId: string,
    membershipId: string,
    quizId: string,
  ) {
    const [summary] = await this.tx
      .select({
        attemptsCount: sql<number>`count(*)::int`,
        solved: sql<boolean>`coalesce(bool_or(${courseQuizAttemptsTable.isCorrect}), false)`,
      })
      .from(courseQuizAttemptsTable)
      .where(
        and(
          eq(courseQuizAttemptsTable.tenantId, tenantId),
          eq(courseQuizAttemptsTable.membershipId, membershipId),
          eq(courseQuizAttemptsTable.quizId, quizId),
        ),
      );

    const [latest] = await this.tx
      .select({
        selectedOption: courseQuizAttemptsTable.selectedOption,
        isCorrect: courseQuizAttemptsTable.isCorrect,
        submittedAt: courseQuizAttemptsTable.submittedAt,
      })
      .from(courseQuizAttemptsTable)
      .where(
        and(
          eq(courseQuizAttemptsTable.tenantId, tenantId),
          eq(courseQuizAttemptsTable.membershipId, membershipId),
          eq(courseQuizAttemptsTable.quizId, quizId),
        ),
      )
      .orderBy(desc(courseQuizAttemptsTable.submittedAt))
      .limit(1);

    return {
      attemptsCount: summary?.attemptsCount ?? 0,
      solved: summary?.solved ?? false,
      lastAttempt: latest ?? null,
    };
  }

  async appendAttempt(input: {
    tenantId: string;
    quizId: string;
    membershipId: string;
    selectedOption: QuizOptionKey;
    isCorrect: boolean;
  }) {
    const [attempt] = await this.tx
      .insert(courseQuizAttemptsTable)
      .values({
        tenantId: input.tenantId,
        quizId: input.quizId,
        membershipId: input.membershipId,
        selectedOption: input.selectedOption,
        isCorrect: input.isCorrect,
      })
      .returning();

    return attempt;
  }

  async updateById(
    tenantId: string,
    quizId: string,
    patch: UpdateQuizRowInput,
    scope?: { courseId?: string | null; lessonId?: string | null },
  ) {
    const conditions = [
      eq(courseQuizTable.tenantId, tenantId),
      eq(courseQuizTable.id, quizId),
      isNull(courseQuizTable.effectiveEndDate),
    ];

    if (scope?.courseId) {
      conditions.push(eq(courseQuizTable.courseId, scope.courseId));
    }
    if (scope?.lessonId) {
      conditions.push(eq(courseQuizTable.lessonId, scope.lessonId));
    }

    const [updated] = await this.tx
      .update(courseQuizTable)
      .set({
        ...(patch.title !== undefined ? { title: patch.title } : {}),
        ...(patch.question !== undefined ? { question: patch.question } : {}),
        ...(patch.options !== undefined ? { options: patch.options } : {}),
        ...(patch.correctOption !== undefined
          ? { correctOption: patch.correctOption }
          : {}),
        ...(patch.hint !== undefined ? { hint: patch.hint } : {}),
        ...(patch.metadata !== undefined ? { metadata: patch.metadata } : {}),
        updatedAt: new Date(),
      })
      .where(and(...conditions))
      .returning();

    return updated ?? null;
  }
}
