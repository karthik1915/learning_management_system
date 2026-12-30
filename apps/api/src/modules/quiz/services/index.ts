import type {
  QuizMetadata,
  QuizOptionKey,
  QuizOptionsMap,
  QuizType,
} from "@/db/schemas/learning";
import { QuizRepository } from "../quiz.repository";

export type QuizViewer = {
  tenantId: string;
  membershipId: string;
  permissions: string[];
};

export type CreateLessonQuizInput = {
  courseId?: string | null;
  lessonId?: string | null;
  quizType?: QuizType;
  title: string;
  question: string;
  options: QuizOptionsMap;
  correctOption: QuizOptionKey;
  hint?: string | null;
  metadata?: QuizMetadata;
};

export type UpdateQuizInput = {
  quizId: string;
  courseId?: string;
  lessonId?: string;
  title?: string;
  question?: string;
  options?: QuizOptionsMap;
  correctOption?: QuizOptionKey;
  hint?: string | null;
  metadata?: QuizMetadata;
};

export class QuizService {
  private readonly repo: QuizRepository;

  constructor(private readonly tx: any) {
    this.repo = new QuizRepository(tx);
  }

  async createQuiz(viewer: QuizViewer, input: CreateLessonQuizInput) {
    const quizType: QuizType = input.quizType ?? "LESSON";

    if (quizType === "LESSON" && (!input.courseId || !input.lessonId)) {
      throw new Error("INVALID_QUIZ_SCOPE");
    }

    const created = await this.repo.create({
      tenantId: viewer.tenantId,
      quizType,
      courseId: quizType === "LESSON" ? (input.courseId ?? null) : null,
      lessonId: quizType === "LESSON" ? (input.lessonId ?? null) : null,
      title: input.title.trim(),
      question: input.question.trim(),
      options: {
        option1: input.options.option1.trim(),
        option2: input.options.option2.trim(),
        option3: input.options.option3.trim(),
        option4: input.options.option4.trim(),
      },
      correctOption: input.correctOption,
      hint: input.hint?.trim() || null,
      metadata: input.metadata ?? {},
      createdBy: viewer.membershipId,
    });

    return {
      id: created.id,
      quizId: created.id,
      quiz: {
        id: created.id,
        quizType: created.quizType,
        courseId: created.courseId,
        lessonId: created.lessonId,
        title: created.title,
        question: created.question,
        options: created.options,
        hint: created.hint,
        metadata: created.metadata,
      },
    };
  }

  async getQuiz(
    viewer: QuizViewer,
    params: { quizId: string; courseId?: string; lessonId?: string },
  ) {
    const quiz = await this.repo.findActiveById(viewer.tenantId, params.quizId);
    if (!quiz) return null;

    if (params.courseId && quiz.courseId !== params.courseId) return null;
    if (params.lessonId && quiz.lessonId !== params.lessonId) return null;

    const summary = await this.repo.getAttemptSummary(
      viewer.tenantId,
      viewer.membershipId,
      quiz.id,
    );

    const canManage = viewer.permissions.includes("courses.manage");

    return {
      id: quiz.id,
      quizType: quiz.quizType,
      courseId: quiz.courseId,
      lessonId: quiz.lessonId,
      title: quiz.title,
      question: quiz.question,
      options: quiz.options,
      hint: quiz.hint,
      metadata: quiz.metadata,
      // Never leak answer key to learners
      ...(canManage ? { correctOption: quiz.correctOption } : {}),
      attempted: summary.attemptsCount > 0,
      attemptsCount: summary.attemptsCount,
      solved: summary.solved,
      lastAttempt: summary.lastAttempt,
    };
  }

  async submitAnswer(
    viewer: QuizViewer,
    params: {
      quizId: string;
      courseId?: string;
      lessonId?: string;
      selectedOption: QuizOptionKey;
    },
  ) {
    const quiz = await this.repo.findActiveById(viewer.tenantId, params.quizId);
    if (!quiz) return null;

    if (params.courseId && quiz.courseId !== params.courseId) return null;
    if (params.lessonId && quiz.lessonId !== params.lessonId) return null;

    const prev = await this.repo.getAttemptSummary(
      viewer.tenantId,
      viewer.membershipId,
      quiz.id,
    );

    const isCorrect = params.selectedOption === quiz.correctOption;

    const attempt = await this.repo.appendAttempt({
      tenantId: viewer.tenantId,
      quizId: quiz.id,
      membershipId: viewer.membershipId,
      selectedOption: params.selectedOption,
      isCorrect,
    });

    return {
      attemptId: attempt.id,
      submittedAt: attempt.submittedAt,
      isCorrect,
      solved: prev.solved || isCorrect,
      attemptsCount: prev.attemptsCount + 1,
      hint: isCorrect ? null : quiz.hint,
    };
  }

  async updateQuiz(viewer: QuizViewer, input: UpdateQuizInput) {
    const existing = await this.repo.findActiveById(
      viewer.tenantId,
      input.quizId,
    );
    if (!existing) return null;

    if (input.courseId && existing.courseId !== input.courseId) return null;
    if (input.lessonId && existing.lessonId !== input.lessonId) return null;

    const updated = await this.repo.updateById(
      viewer.tenantId,
      input.quizId,
      {
        ...(input.title !== undefined ? { title: input.title.trim() } : {}),
        ...(input.question !== undefined
          ? { question: input.question.trim() }
          : {}),
        ...(input.options !== undefined
          ? {
              options: {
                option1: input.options.option1.trim(),
                option2: input.options.option2.trim(),
                option3: input.options.option3.trim(),
                option4: input.options.option4.trim(),
              },
            }
          : {}),
        ...(input.correctOption !== undefined
          ? { correctOption: input.correctOption }
          : {}),
        ...(input.hint !== undefined
          ? { hint: input.hint?.trim() || null }
          : {}),
        ...(input.metadata !== undefined ? { metadata: input.metadata } : {}),
      },
      { courseId: input.courseId, lessonId: input.lessonId },
    );

    if (!updated) return null;

    return {
      id: updated.id,
      quizId: updated.id,
      quiz: {
        id: updated.id,
        quizType: updated.quizType,
        courseId: updated.courseId,
        lessonId: updated.lessonId,
        title: updated.title,
        question: updated.question,
        options: updated.options,
        correctOption: updated.correctOption,
        hint: updated.hint,
        metadata: updated.metadata,
      },
    };
  }
}

export function quizService(tx: any) {
  return new QuizService(tx);
}
