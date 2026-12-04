import { CourseAccessService } from "./course-access";
import type { CoursesRepository } from "../courses.repository";

import { Viewer } from "@/types/course";

export class CourseLessonService {
  private access: CourseAccessService;

  constructor(private repo: CoursesRepository) {
    this.access = new CourseAccessService(this.repo);
  }

  /** /courses/:courseId/lessons — Lightweight lesson metadata, lock state, and progress. */
  async list(viewer: Viewer, courseId: string) {
    const resolved = await this.access.resolveAccess(viewer, courseId);
    if (!resolved) return null;

    const { course, enrollment, manager } = resolved;
    const rows = await this.repo.lessons(viewer.tenantId, courseId, !manager);

    const progressList = enrollment
      ? await this.repo.lessonProgress(viewer.tenantId, enrollment.id)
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

    const lesson = await this.repo.lessonById(
      v.tenantId,
      courseId,
      lessonId,
      !manager,
    );
    if (!lesson) return null;

    const enforceLocks = !manager && course.isSequentialUnlock;
    const lessonProgressList = enrollment
      ? await this.repo.lessonProgress(v.tenantId, enrollment.id)
      : [];
    const progressByLesson = new Map(
      lessonProgressList.map((p) => [p.lessonId, p]),
    );

    let locked = false;
    if (enforceLocks) {
      const orderedLessons = await this.repo.lessons(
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
      this.repo.lessonBlocks(v.tenantId, lesson.id),
      enrollment ? this.repo.blockProgress(v.tenantId, enrollment.id) : [],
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
}
