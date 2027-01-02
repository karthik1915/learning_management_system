import { Elysia } from "elysia";
import { studentEnrolledCoursesResponseSchema } from "@lms/contracts";
import { doc } from "@/lib/openapi";
import { session } from "@/plugins/session";

import { coursesService } from "@/modules/courses/services";

/**
 *  GET - /me/courses
 *  Returns enrolled courses and progress metadata for the current student.
 */
export const getMeCoursesRoute = new Elysia({ name: "me.courses" })
  .use(session)
  .get(
    "/courses",
    async ({ scope, tenantId, member }) => {
      const rows = await scope((tx) =>
        coursesService(tx).course.listStudentCourses(tenantId, member.id),
      );

      const toIso = (d: Date | string | null): string | null =>
        d ? (d instanceof Date ? d.toISOString() : d) : null;

      return studentEnrolledCoursesResponseSchema.parse({
        courses: rows.map((row) => ({
          enrollmentId: row.enrollmentId,
          enrollmentStatus: row.enrollmentStatus,
          enrolledAt: toIso(row.enrolledAt)!,
          dueDate: row.dueDate,
          startedAt: toIso(row.startedAt),
          lastAccessedAt: toIso(row.lastAccessedAt),
          completedAt: toIso(row.completedAt),
          progressPercent: row.progressPercent,
          completedLessons: row.completedLessons,
          totalLessons: row.totalLessons,
          course: {
            id: row.course.id,
            slug: row.course.slug,
            title: row.course.title,
            description: row.course.description,
            status: row.course.status,
            thumbnailUrl: row.course.thumbnail_url,
            updatedAt: toIso(row.course.updated_at)!,
          },
        })),
      });
    },
    {
      detail: doc("People", "List student's enrolled courses", {
        description:
          "Returns active/enrolled courses with enrollment progress metadata for the authenticated member.",
        permission: "courses.read",
      }),
    },
  );
