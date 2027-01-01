import { z } from "zod";
import { courseBaseItemSchema } from "../../courses/base";

export const studentCourseListItemSchema = courseBaseItemSchema.extend({
  enrollmentId: z.string().nullable().optional(),
  enrollmentStatus: z.string().nullable().optional(),
  progressPercentage: z.number().min(0).max(100).nullable().default(null),
  completedLessons: z.number().int().nonnegative().optional(),
  lastAccessedAt: z.string().nullable().optional(),
  dueDate: z.string().nullable().optional(),
  isLocked: z.boolean().optional(),
});
export type StudentCourseListItem = z.infer<typeof studentCourseListItemSchema>;

export const studentCourseListResponseSchema = z.array(
  studentCourseListItemSchema,
);
export type StudentCourseListResponse = z.infer<
  typeof studentCourseListResponseSchema
>;
