import { Viewer } from "@/types/course";
import type { CoursesRepository } from "../courses.repository";

export type LessonLockItem = {
  id: string;
  isPreview: boolean;
};

export type LessonCompletionLookup = {
  get: (lessonId: string) => { status?: string } | undefined;
};

export const isAdmin = (viewer: Viewer) =>
  viewer.permissions.includes("courses.manage_all");

export class CourseAccessService {
  constructor(private repo: CoursesRepository) {}

  async resolveAccess(viewer: Viewer, courseId: string) {
    const course = await this.repo.findById(viewer.tenantId, courseId);
    if (!course) return null;

    const [teaching, enrollment] = await Promise.all([
      this.repo.instructorLink(viewer.tenantId, courseId, viewer.membershipId),
      this.repo.activeEnrollment(
        viewer.tenantId,
        courseId,
        viewer.membershipId,
      ),
    ]);

    const manager = isAdmin(viewer) || !!teaching;
    const student = !!enrollment && course.status === "PUBLISHED";
    if (!manager && !student) return null;

    return {
      course,
      teaching,
      enrollment: enrollment ?? null,
      manager,
      viewer: {
        role: isAdmin(viewer)
          ? ("ADMIN" as const)
          : teaching
            ? ("INSTRUCTOR" as const)
            : ("STUDENT" as const),
        canEdit: isAdmin(viewer) || !!teaching?.canEdit,
        enrollment: enrollment ?? null,
      },
    };
  }

  /** Computes per-lesson lock flags in sequential order for student views. */
  computeSequentialLocks(
    orderedLessons: LessonLockItem[],
    progressByLesson: LessonCompletionLookup,
    enforceLocks: boolean,
  ) {
    const lockedById = new Map<string, boolean>();
    let previousCompleted = true;

    for (const item of orderedLessons) {
      const locked = enforceLocks && !item.isPreview && !previousCompleted;
      lockedById.set(item.id, locked);
      previousCompleted = progressByLesson.get(item.id)?.status === "COMPLETED";
    }

    return lockedById;
  }
}
