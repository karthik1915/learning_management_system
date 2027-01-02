import { z } from "zod";
import { progressStatusSchema } from "../../base";

export const lessonStatusSchema = z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]);
export type LessonStatus = z.infer<typeof lessonStatusSchema>;

export const enrollmentLifecycleStatusSchema = z.enum([
  "ACTIVE",
  "COMPLETED",
  "DROPPED",
]);
export type EnrollmentLifecycleStatus = z.infer<
  typeof enrollmentLifecycleStatusSchema
>;

export const lessonProgressSummarySchema = z.object({
  status: z.union([progressStatusSchema, z.string()]),
  progressPercent: z.number().min(0).max(100),
  completedBlocks: z.number().int().min(0),
  requiredBlocks: z.number().int().min(0),
  timeSpentSeconds: z.number().int().min(0),
  completedAt: z.iso.datetime().nullable(),
});
export type LessonProgressSummary = z.infer<typeof lessonProgressSummarySchema>;

export const courseLessonListItemSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string().nullable(),
  sortOrder: z.number().int(),
  status: z.union([lessonStatusSchema, z.string()]),
  isPreview: z.boolean(),
  estimatedMinutes: z.number().int().nullable(),
  locked: z.boolean(),
  progress: lessonProgressSummarySchema.nullable(),
});
export type CourseLessonListItem = z.infer<typeof courseLessonListItemSchema>;

export const courseLessonListResponseSchema = z.array(
  courseLessonListItemSchema,
);
export type CourseLessonListResponse = z.infer<
  typeof courseLessonListResponseSchema
>;

/* -------------------------------------------------------------------------- */
/* Progress Read (Sparse rows for enrollment)                                 */
/* -------------------------------------------------------------------------- */

export const lessonProgressItemSchema = z.object({
  id: z.uuid(),
  enrollmentId: z.uuid(),
  lessonId: z.uuid(),
  status: progressStatusSchema,
  progressPercent: z.number().int().min(0).max(100),
  completedBlocks: z.number().int().min(0),
  requiredBlocks: z.number().int().min(0),
  timeSpentSeconds: z.number().int().min(0),
  startedAt: z.iso.datetime().nullable(),
  lastAccessedAt: z.iso.datetime().nullable(),
  completedAt: z.iso.datetime().nullable(),
});
export type LessonProgressItem = z.infer<typeof lessonProgressItemSchema>;

export const getCourseLessonsProgressResponseSchema = z.object({
  enrollmentId: z.uuid(),
  enrollmentStatus: enrollmentLifecycleStatusSchema,
  lessons: z.array(lessonProgressItemSchema),
});
export type GetCourseLessonsProgressResponse = z.infer<
  typeof getCourseLessonsProgressResponseSchema
>;

/* -------------------------------------------------------------------------- */
/* Start Course / Start Lesson                                                */
/* -------------------------------------------------------------------------- */

export const startCourseRequestSchema = z.object({
  courseId: z.uuid(),
});
export type StartCourseRequest = z.infer<typeof startCourseRequestSchema>;

export const startCourseResponseSchema = z.object({
  enrollmentId: z.uuid(),
  courseId: z.uuid(),
  lessonId: z.uuid().nullable(),
  nextLessonId: z.uuid().nullable(),
  lessonProgress: lessonProgressItemSchema.nullable(),
  courseCompleted: z.boolean(),
});
export type StartCourseResponse = z.infer<typeof startCourseResponseSchema>;

export const startLessonRequestSchema = z.object({
  courseId: z.uuid(),
  lessonId: z.uuid(),
});
export type StartLessonRequest = z.infer<typeof startLessonRequestSchema>;

export const startLessonResponseSchema = z.object({
  enrollmentId: z.uuid(),
  lessonId: z.uuid(),
  nextLessonId: z.uuid().nullable(),
  lessonProgress: lessonProgressItemSchema,
});
export type StartLessonResponse = z.infer<typeof startLessonResponseSchema>;

/* -------------------------------------------------------------------------- */
/* Complete Lesson / Complete Course                                          */
/* -------------------------------------------------------------------------- */

export const completeLessonRequestSchema = z.object({
  timeSpentDeltaSeconds: z.number().int().min(0).max(86_400).optional(),
  startNext: z.boolean().default(true),
});
export type CompleteLessonRequest = z.infer<typeof completeLessonRequestSchema>;

export const completeCourseResponseSchema = z.object({
  enrollmentId: z.uuid(),
  courseId: z.uuid(),
  status: enrollmentLifecycleStatusSchema,
  completedLessons: z.number().int().min(0),
  totalLessons: z.number().int().min(0),
  progressPercent: z.number().min(0).max(100),
  completedAt: z.iso.datetime().nullable(),
});
export type CompleteCourseResponse = z.infer<
  typeof completeCourseResponseSchema
>;

export const completeLessonResponseSchema = z.object({
  enrollmentId: z.uuid(),
  lessonId: z.uuid(),
  lessonProgress: lessonProgressItemSchema,
  nextLessonId: z.uuid().nullable(),
  nextLessonProgress: lessonProgressItemSchema.nullable(),
  courseCompleted: z.boolean(),
  course: completeCourseResponseSchema.nullable(),
});
export type CompleteLessonResponse = z.infer<
  typeof completeLessonResponseSchema
>;
