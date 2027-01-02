import { z } from "zod";

export const courseLevelSchema = z.enum([
  "BEGINNER",
  "INTERMEDIATE",
  "ADVANCED",
]);
export type CourseLevel = z.infer<typeof courseLevelSchema>;

export const courseStatusSchema = z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]);
export type CourseStatus = z.infer<typeof courseStatusSchema>;

export const lessonStatusSchema = z.enum(["DRAFT", "PUBLISHED"]);
export type LessonStatus = z.infer<typeof lessonStatusSchema>;

export const progressStatusSchema = z.enum([
  "NOT_STARTED",
  "IN_PROGRESS",
  "COMPLETED",
]);
export type ProgressStatus = z.infer<typeof progressStatusSchema>;

export const courseDeliveryModeSchema = z.enum([
  "SELF_PACED",
  "COHORT",
  "LIVE",
  "HYBRID",
]);
export type CourseDeliveryMode = z.infer<typeof courseDeliveryModeSchema>;

export const courseBaseItemSchema = z.object({
  id: z.string(),
  slug: z.string(),
  title: z.string(),
  summary: z.string().nullable(),
  thumbnailUrl: z.string().nullable().optional(),
  status: courseStatusSchema,
  isSequentialUnlock: z.boolean(),
  estimatedMinutes: z.number().int().nonnegative().nullable(),
  publishedAt: z.string().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
  lessonCount: z.number().int().nonnegative(),
});
export type CourseBaseItem = z.infer<typeof courseBaseItemSchema>;

export const lessonProgressSummarySchema = z.object({
  status: z.union([progressStatusSchema, z.string()]),
  progressPercent: z.number().min(0).max(100),
  completedBlocks: z.number().int().min(0),
  requiredBlocks: z.number().int().min(0),
  timeSpentSeconds: z.number().int().min(0),
  completedAt: z.iso.datetime().nullable(),
});
export type LessonProgressSummary = z.infer<typeof lessonProgressSummarySchema>;

export const courseLessonBaseSchema = z.object({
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
export type CourseLessonBase = z.infer<typeof courseLessonBaseSchema>;

export const paginationMetaSchema = z.object({
  page: z.number().int().positive(),
  limit: z.number().int().positive(),
  total: z.number().int().nonnegative(),
  totalPages: z.number().int().nonnegative(),
});
