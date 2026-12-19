import { CourseAccessService } from "./course-access";
import type { CoursesRepository } from "../courses.repository";
import type { LessonsRepository } from "../lessons.repository";
import type { Viewer } from "@/types/course";

import type {
  LessonBlockType,
  ResourceProvider,
} from '@lms/types/courses'

export type AddLessonToCourseInput = {
  title: string;
  description?: string;
};

export type AddLessonBlockInput = {
  courseId: string;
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
  isRequired?: boolean;
};

export type UpdateLessonBlockInput = {
  courseId: string;
  lessonId: string;
  blockId: string;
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

export type UpdateLessonMetaInput = {
  courseId: string;
  lessonId: string;
  title: string;
  description?: string | null;
};

export class CourseLessonService {
  private readonly access: CourseAccessService;

  constructor(
    private readonly coursesRepo: CoursesRepository,
    private readonly lessonsRepo: LessonsRepository,
  ) {
    this.access = new CourseAccessService(this.coursesRepo);
  }

  /** /courses/:courseId/lessons — Lightweight lesson metadata, lock state, and progress. */
  async list(viewer: Viewer, courseId: string) {
    const resolved = await this.access.resolveAccess(viewer, courseId);
    if (!resolved) return null;

    const { course, enrollment, manager } = resolved;
    const rows = await this.lessonsRepo.listByCourse(
      viewer.tenantId,
      courseId,
      !manager,
    );

    const progressList = enrollment
      ? await this.lessonsRepo.lessonProgress(viewer.tenantId, enrollment.id)
      : [];
    const progressByLesson = new Map(progressList.map((p) => [p.lessonId, p]));

    const enforceLocks = !manager && course.isSequentialUnlock;
    const lockedById = this.access.computeSequentialLocks(
      rows,
      progressByLesson,
      enforceLocks,
    );

    const lessons = rows.map((lesson) => {
      const progress = progressByLesson.get(lesson.id);

      return {
        ...lesson,
        locked: lockedById.get(lesson.id) ?? false,
        progress: enrollment
          ? {
              status: progress?.status ?? "NOT_STARTED",
              progressPercent: progress?.progressPercent ?? 0,
              completedBlocks: progress?.completedBlocks ?? 0,
              requiredBlocks: progress?.requiredBlocks ?? 0,
              timeSpentSeconds: progress?.timeSpentSeconds ?? 0,
              completedAt: progress?.completedAt ?? null,
            }
          : null,
      };
    });

    return { lessons };
  }

  /** /courses/:courseId/:lessonId — Single lesson details, full blocks, lock state, and progress. */
  async detail(v: Viewer, courseId: string, lessonId: string) {
    const resolved = await this.access.resolveAccess(v, courseId);
    if (!resolved) return null;

    const { course, enrollment, manager, viewer } = resolved;

    const lesson = await this.lessonsRepo.findById(
      v.tenantId,
      courseId,
      lessonId,
      !manager,
    );
    if (!lesson) return null;

    const enforceLocks = !manager && course.isSequentialUnlock;
    const lessonProgressList = enrollment
      ? await this.lessonsRepo.lessonProgress(v.tenantId, enrollment.id)
      : [];
    const progressByLesson = new Map(
      lessonProgressList.map((p) => [p.lessonId, p]),
    );

    let locked = false;
    if (enforceLocks) {
      const orderedLessons = await this.lessonsRepo.listByCourse(
        v.tenantId,
        courseId,
        true,
      );
      const lockedById = this.access.computeSequentialLocks(
        orderedLessons,
        progressByLesson,
        true,
      );
      locked = lockedById.get(lesson.id) ?? false;
    }

    const [blocks, blockProgressList] = await Promise.all([
      this.lessonsRepo.blocksByLesson(v.tenantId, lesson.id),
      enrollment
        ? this.lessonsRepo.blockProgress(v.tenantId, enrollment.id)
        : [],
    ]);

    const progress = progressByLesson.get(lesson.id);
    const statusByBlock = new Map(blockProgressList.map((p) => [p.blockId, p]));

    return {
      course: {
        id: course.id,
        title: course.title,
        slug: course.slug,
        status: course.status,
        isSequentialUnlock: course.isSequentialUnlock,
      },
      viewer,
      lesson: {
        ...lesson,
        locked,
        progress: enrollment
          ? {
              status: progress?.status ?? "NOT_STARTED",
              progressPercent: progress?.progressPercent ?? 0,
              completedBlocks: progress?.completedBlocks ?? 0,
              requiredBlocks: progress?.requiredBlocks ?? 0,
              timeSpentSeconds: progress?.timeSpentSeconds ?? 0,
              completedAt: progress?.completedAt ?? null,
            }
          : null,
        blocks: blocks.map(({ lessonId: _lessonId, ...block }) => ({
          ...block,
          status: enrollment
            ? (statusByBlock.get(block.id)?.status ?? "NOT_STARTED")
            : null,
        })),
      },
    };
  }

  /** POST /courses/:courseId/lessons — Creates a draft lesson at the end of the course. */
  async addLessonToCourse(viewer: Viewer, courseId:string, input: AddLessonToCourseInput) {
    const resolved = await this.access.resolveAccess(viewer, courseId);
    if (!resolved) return null;

    const { manager } = resolved;
    if (!manager) {
      throw new Error("FORBIDDEN_COURSE_EDIT");
    }

    const sortOrder = await this.lessonsRepo.nextSortOrder(
      viewer.tenantId,
      courseId,
    );

    return this.lessonsRepo.insertLesson({
      tenantId: viewer.tenantId,
      courseId: courseId,
      title: input.title,
      description: input.description ?? null,
      sortOrder,
      status: "DRAFT",
      isPreview: false,
      createdBy: viewer.membershipId,
    });
  }

  /** POST /courses/:courseId/lessons/:lessonId/blocks — Appends a block to a lesson. */
    async addBlockToLesson(viewer: Viewer, input: AddLessonBlockInput) {
      const resolved = await this.access.resolveAccess(viewer, input.courseId);
      if (!resolved) return null;

      if (!resolved.manager ) {
        throw new Error("FORBIDDEN_COURSE_EDIT");
      }

      const lesson = await this.lessonsRepo.findById(
        viewer.tenantId,
        input.courseId,
        input.lessonId,
        false,
      );
      if (!lesson) return null;

      if (input.blockType === "TEXT" && !input.bodyMarkdown?.trim()) {
        throw new Error("INVALID_BLOCK_CONTENT");
      }
      if (
        (input.blockType === "VIDEO" ||
          input.blockType === "DOCUMENT" ||
          input.blockType === "LINK") &&
        !input.resourceUrl?.trim()
      ) {
        throw new Error("INVALID_BLOCK_CONTENT");
      }
      if (
        (input.blockType === "CODING" || input.blockType === "QUIZ") &&
        !input.refId?.trim()
      ) {
        throw new Error("INVALID_BLOCK_CONTENT");
      }

      const sortOrder = await this.lessonsRepo.nextBlockSortOrder(
        viewer.tenantId,
        input.lessonId,
      );

      return this.lessonsRepo.insertBlock({
        tenantId: viewer.tenantId,
        lessonId: input.lessonId,
        blockType: input.blockType,
        title: input.title?.trim() || null,
        bodyMarkdown:
          input.blockType === "TEXT"
            ? (input.bodyMarkdown ?? null)
            : input.bodyMarkdown?.trim() || null,
        resourceProvider:
          input.resourceProvider ??
          (input.blockType === "DOCUMENT"
            ? "UPLOAD"
            : input.blockType === "LINK"
              ? "EXTERNAL"
              : null),
        resourceUrl: input.resourceUrl?.trim() || null,
        resourceName: input.resourceName?.trim() || null,
        mimeType: input.mimeType?.trim() || null,
        sizeBytes: input.sizeBytes ?? null,
        durationSeconds: input.durationSeconds ?? null,
        refId: input.refId?.trim() || null,
        config: input.config ?? {},
        sortOrder,
        isRequired: input.isRequired ?? true,
        createdBy: viewer.membershipId,
      });
  }

  async updateLesson(viewer: Viewer, input: UpdateLessonMetaInput) {
    const resolved = await this.access.resolveAccess(viewer, input.courseId);
    if (!resolved) return null;

    if (!resolved.manager && !resolved.canEdit) {
      throw new Error("FORBIDDEN_COURSE_EDIT");
    }

    const existing = await this.lessonsRepo.findById(
      viewer.tenantId,
      input.courseId,
      input.lessonId,
      false,
    );
    if (!existing) return null;

    return this.lessonsRepo.updateLesson({
      tenantId: viewer.tenantId,
      courseId: input.courseId,
      lessonId: input.lessonId,
      updatedBy: viewer.membershipId,
      title: input.title.trim(),
      description: input.description?.trim() || null,
    });
  }

  async updateBlock(viewer: Viewer, input: UpdateLessonBlockInput) {
      const resolved = await this.access.resolveAccess(viewer, input.courseId);
      if (!resolved) return null;

      if (!resolved.manager) {
        throw new Error("FORBIDDEN_COURSE_EDIT");
      }

      const existingLesson = await this.lessonsRepo.findById(
        viewer.tenantId,
        input.courseId,
        input.lessonId,
        false,
      );
      if (!existingLesson) return null;

      const existingBlock = await this.lessonsRepo.findBlockById?.(
        viewer.tenantId,
        input.lessonId,
        input.blockId,
      );
      if (existingBlock === null) return null;

      const effectiveType = input.patch.blockType ?? existingBlock?.blockType;
      const effectiveMarkdown =
        input.patch.bodyMarkdown !== undefined
          ? input.patch.bodyMarkdown
          : existingBlock?.bodyMarkdown;
      const effectiveUrl =
        input.patch.resourceUrl !== undefined
          ? input.patch.resourceUrl
          : existingBlock?.resourceUrl;
      const effectiveRefId =
        input.patch.refId !== undefined ? input.patch.refId : existingBlock?.refId;

      if (effectiveType === "TEXT" && !effectiveMarkdown?.trim()) {
        throw new Error("INVALID_BLOCK_CONTENT");
      }
      if (
        (effectiveType === "VIDEO" ||
          effectiveType === "DOCUMENT" ||
          effectiveType === "LINK") &&
        !effectiveUrl?.trim()
      ) {
        throw new Error("INVALID_BLOCK_CONTENT");
      }
      if (
        (effectiveType === "CODING" || effectiveType === "QUIZ") &&
        !effectiveRefId?.trim()
      ) {
        throw new Error("INVALID_BLOCK_CONTENT");
      }

      return this.lessonsRepo.updateBlock({
        tenantId: viewer.tenantId,
        courseId: input.courseId,
        lessonId: input.lessonId,
        blockId: input.blockId,
        updatedBy: viewer.membershipId,
        patch: input.patch,
      });
    }
}
