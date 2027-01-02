import type {
  CompleteCourseResponse,
  CompleteLessonResponse,
  GetCourseLessonsProgressResponse,
  LessonProgressItem,
  StartCourseResponse,
  StartLessonResponse,
} from "@lms/contracts";

import type { CoursesRepository } from "../courses.repository";
import type { EnrollmentsRepository } from "../enrollments.repository";
import type { LessonsRepository } from "../lessons.repository";
import type { CourseProgressRepository } from "../progress.repository";

import { ProgressServiceError } from "@/errors";

type LessonProgressRow = Awaited<
  ReturnType<LessonsRepository["courseLessonsProgress"]>
>[number];

function toIsoOrNull(value: Date | string | null): string | null {
  if (!value) return null;
  return value instanceof Date ? value.toISOString() : value;
}

function toLessonProgressItem(row: LessonProgressRow): LessonProgressItem {
  return {
    id: row.id,
    enrollmentId: row.enrollmentId,
    lessonId: row.lessonId,
    status: row.status as LessonProgressItem["status"],
    progressPercent: row.progressPercent,
    completedBlocks: row.completedBlocks,
    requiredBlocks: row.requiredBlocks,
    timeSpentSeconds: row.timeSpentSeconds,
    startedAt: toIsoOrNull(row.startedAt),
    lastAccessedAt: toIsoOrNull(row.lastAccessedAt),
    completedAt: toIsoOrNull(row.completedAt),
  };
}

export class CourseProgressService {
  constructor(
    private readonly coursesRepo: CoursesRepository,
    private readonly lessonsRepo: LessonsRepository,
    private readonly enrollmentRepo: EnrollmentsRepository,
    private readonly progressRepo: CourseProgressRepository,
  ) {}

  private async requireActiveEnrollment(
    tenantId: string,
    courseId: string,
    membershipId: string,
  ) {
    const enrollment = await this.enrollmentRepo.findCurrentEnrollment(
      tenantId,
      courseId,
      membershipId,
    );

    if (!enrollment) {
      throw new ProgressServiceError(
        "ENROLLMENT_NOT_FOUND",
        "Active course enrollment not found",
        404,
      );
    }

    if (enrollment.enrollmentStatus === "DROPPED") {
      throw new ProgressServiceError(
        "ENROLLMENT_INACTIVE",
        "Enrollment is no longer active",
        409,
      );
    }

    return enrollment;
  }

  private async getOrderedPublishedLessons(tenantId: string, courseId: string) {
    const lessons = await this.lessonsRepo.listByCourse(tenantId, courseId);
    return lessons
      .filter((l) => l.status === "PUBLISHED")
      .sort((a, b) => a.sortOrder - b.sortOrder);
  }

  private async getLessonProgressRow(
    tenantId: string,
    enrollmentId: string,
    lessonId: string,
  ): Promise<LessonProgressRow | undefined> {
    const rows = await this.lessonsRepo.courseLessonsProgress(
      tenantId,
      enrollmentId,
      lessonId,
    );
    return rows[0];
  }

  /** Returns only the sparse lesson progress rows that currently exist for the enrollment. */
  async getCourseLessonsProgress(
    tenantId: string,
    membershipId: string,
    courseId: string,
  ): Promise<GetCourseLessonsProgressResponse> {
    const enrollment = await this.requireActiveEnrollment(
      tenantId,
      courseId,
      membershipId,
    );

    const rows = await this.lessonsRepo.courseLessonsProgress(
      tenantId,
      enrollment.enrollmentId,
    );

    return {
      enrollmentId: enrollment.enrollmentId,
      enrollmentStatus:
        enrollment.enrollmentStatus as GetCourseLessonsProgressResponse["enrollmentStatus"],
      lessons: rows.map((row) => toLessonProgressItem(row)),
    };
  }

  async startCourse(
    tenantId: string,
    membershipId: string,
    courseId: string,
  ): Promise<StartCourseResponse> {
    const enrollment = await this.requireActiveEnrollment(
      tenantId,
      courseId,
      membershipId,
    );
    const lessons = await this.getOrderedPublishedLessons(tenantId, courseId);
    const now = new Date();

    if (lessons.length === 0) {
      return {
        enrollmentId: enrollment.enrollmentId,
        courseId,
        lessonId: null,
        nextLessonId: null,
        lessonProgress: null,
        courseCompleted: false,
      };
    }

    const firstLesson = lessons[0];
    const nextLesson = lessons[1] ?? null;

    const existing = await this.getLessonProgressRow(
      tenantId,
      enrollment.enrollmentId,
      firstLesson.id,
    );

    const lessonRow = await this.progressRepo.upsertLessonProgress({
      tenantId,
      enrollmentId: enrollment.enrollmentId,
      lessonId: firstLesson.id,
      status: existing?.status === "COMPLETED" ? "COMPLETED" : "IN_PROGRESS",
      progressPercent: existing?.progressPercent ?? 0,
      completedBlocks: existing?.completedBlocks ?? 0,
      requiredBlocks: existing?.requiredBlocks ?? 0,
      timeSpentDeltaSeconds: 0,
      markCompleted: false,
      now,
    });

    await this.progressRepo.rollupEnrollmentProgress({
      tenantId,
      enrollmentId: enrollment.enrollmentId,
      totalPublishedLessons: lessons.length,
      lastLessonId: firstLesson.id,
      now,
    });

    return {
      enrollmentId: enrollment.enrollmentId,
      courseId,
      lessonId: firstLesson.id,
      nextLessonId: nextLesson?.id ?? null,
      lessonProgress: toLessonProgressItem(lessonRow),
      courseCompleted: enrollment.enrollmentStatus === "COMPLETED",
    };
  }

  async startLesson(
    tenantId: string,
    membershipId: string,
    courseId: string,
    lessonId: string,
  ): Promise<StartLessonResponse> {
    const enrollment = await this.requireActiveEnrollment(
      tenantId,
      courseId,
      membershipId,
    );
    const lessons = await this.getOrderedPublishedLessons(tenantId, courseId);
    const idx = lessons.findIndex((l) => l.id === lessonId);

    if (idx === -1) {
      throw new ProgressServiceError(
        "LESSON_NOT_FOUND",
        "Lesson not found in published course curriculum",
        404,
      );
    }

    const now = new Date();
    const existing = await this.getLessonProgressRow(
      tenantId,
      enrollment.enrollmentId,
      lessonId,
    );

    const lessonRow = await this.progressRepo.upsertLessonProgress({
      tenantId,
      enrollmentId: enrollment.enrollmentId,
      lessonId,
      status: existing?.status === "COMPLETED" ? "COMPLETED" : "IN_PROGRESS",
      progressPercent: existing?.progressPercent ?? 0,
      completedBlocks: existing?.completedBlocks ?? 0,
      requiredBlocks: existing?.requiredBlocks ?? 0,
      timeSpentDeltaSeconds: 0,
      markCompleted: false,
      now,
    });

    await this.progressRepo.rollupEnrollmentProgress({
      tenantId,
      enrollmentId: enrollment.enrollmentId,
      totalPublishedLessons: lessons.length,
      lastLessonId: lessonId,
      now,
    });

    return {
      enrollmentId: enrollment.enrollmentId,
      lessonId,
      nextLessonId: lessons[idx + 1]?.id ?? null,
      lessonProgress: toLessonProgressItem(lessonRow),
    };
  }

  async completeCourse(
    tenantId: string,
    membershipId: string,
    courseId: string,
  ): Promise<CompleteCourseResponse> {
    const enrollment = await this.requireActiveEnrollment(
      tenantId,
      courseId,
      membershipId,
    );
    const lessons = await this.getOrderedPublishedLessons(tenantId, courseId);
    const now = new Date();

    const updated = await this.progressRepo.rollupEnrollmentProgress({
      tenantId,
      enrollmentId: enrollment.enrollmentId,
      totalPublishedLessons: lessons.length,
      now,
    });

    const completedLessons = updated?.completedLessons ?? 0;
    const totalLessons = updated?.totalLessons ?? lessons.length;

    return {
      enrollmentId: enrollment.enrollmentId,
      courseId,
      status: (updated?.status ??
        enrollment.enrollmentStatus) as CompleteCourseResponse["status"],
      completedLessons,
      totalLessons,
      progressPercent: Number(updated?.progressPercent ?? 0),
      completedAt: toIsoOrNull(updated?.completedAt ?? null),
    };
  }

  async completeLesson(
    tenantId: string,
    membershipId: string,
    courseId: string,
    lessonId: string,
    opts?: { timeSpentDeltaSeconds?: number; startNext?: boolean },
  ): Promise<CompleteLessonResponse> {
    const enrollment = await this.requireActiveEnrollment(
      tenantId,
      courseId,
      membershipId,
    );
    const lessons = await this.getOrderedPublishedLessons(tenantId, courseId);
    const idx = lessons.findIndex((l) => l.id === lessonId);

    if (idx === -1) {
      throw new ProgressServiceError(
        "LESSON_NOT_FOUND",
        "Lesson not found in published course curriculum",
        404,
      );
    }

    const now = new Date();
    const existing = await this.getLessonProgressRow(
      tenantId,
      enrollment.enrollmentId,
      lessonId,
    );

    const lessonRow = await this.progressRepo.upsertLessonProgress({
      tenantId,
      enrollmentId: enrollment.enrollmentId,
      lessonId,
      status: "COMPLETED",
      progressPercent: 100,
      completedBlocks: existing?.completedBlocks ?? 0,
      requiredBlocks: existing?.requiredBlocks ?? 0,
      timeSpentDeltaSeconds: opts?.timeSpentDeltaSeconds ?? 0,
      markCompleted: true,
      now,
    });

    const nextLesson = lessons[idx + 1] ?? null;
    let nextLessonProgress: LessonProgressItem | null = null;

    if (nextLesson && (opts?.startNext ?? true)) {
      const existingNext = await this.getLessonProgressRow(
        tenantId,
        enrollment.enrollmentId,
        nextLesson.id,
      );

      const nextRow = await this.progressRepo.upsertLessonProgress({
        tenantId,
        enrollmentId: enrollment.enrollmentId,
        lessonId: nextLesson.id,
        status:
          existingNext?.status === "COMPLETED" ? "COMPLETED" : "IN_PROGRESS",
        progressPercent: existingNext?.progressPercent ?? 0,
        completedBlocks: existingNext?.completedBlocks ?? 0,
        requiredBlocks: existingNext?.requiredBlocks ?? 0,
        timeSpentDeltaSeconds: 0,
        markCompleted: false,
        now,
      });

      nextLessonProgress = toLessonProgressItem(nextRow);
    }

    const courseRollup = await this.completeCourse(
      tenantId,
      membershipId,
      courseId,
    );

    const isLastLesson = !nextLesson;
    const courseCompleted = isLastLesson && courseRollup.status === "COMPLETED";

    return {
      enrollmentId: enrollment.enrollmentId,
      lessonId,
      lessonProgress: toLessonProgressItem(lessonRow),
      nextLessonId: nextLesson?.id ?? null,
      nextLessonProgress,
      courseCompleted,
      course: courseCompleted ? courseRollup : null,
    };
  }
}
