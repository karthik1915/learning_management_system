import { z } from "zod";
import { courseBaseItemSchema } from "../base";

export const studentEnrollmentStatusSchema = z.enum([
  "ACTIVE",
  "COMPLETED",
  "DROPPED",
]);
export type StudentEnrollmentStatus = z.infer<
  typeof studentEnrollmentStatusSchema
>;

export const studentCourseSummarySchema = courseBaseItemSchema
  .pick({
    id: true,
    slug: true,
    title: true,
    status: true,
  })
  .extend({
    description: z.string().nullable(),
    thumbnailUrl: z.string().nullable(),
    updatedAt: z.iso.datetime(),
  });
export type StudentCourseSummary = z.infer<typeof studentCourseSummarySchema>;

export const studentCourseEnrollmentItemSchema = z.object({
  enrollmentId: z.uuid(),
  enrollmentStatus: studentEnrollmentStatusSchema,
  enrolledAt: z.iso.datetime(),
  dueDate: z.string().nullable(),
  startedAt: z.iso.datetime().nullable(),
  lastAccessedAt: z.iso.datetime().nullable(),
  completedAt: z.iso.datetime().nullable(),
  progressPercent: z.number().min(0).max(100),
  completedLessons: z.number().int().min(0),
  totalLessons: z.number().int().min(0),
  course: studentCourseSummarySchema,
});
export type StudentCourseEnrollmentItem = z.infer<
  typeof studentCourseEnrollmentItemSchema
>;

export const studentEnrolledCoursesResponseSchema = z.object({
  courses: z.array(studentCourseEnrollmentItemSchema),
});
export type StudentEnrolledCoursesResponse = z.infer<
  typeof studentEnrolledCoursesResponseSchema
>;
