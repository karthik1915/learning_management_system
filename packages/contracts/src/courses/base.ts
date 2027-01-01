import { z } from "zod";

export const courseLevelSchema = z.enum([
  "BEGINNER",
  "INTERMEDIATE",
  "ADVANCED",
]);
export type CourseLevel = z.infer<typeof courseLevelSchema>;

export const courseStatusSchema = z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]);
export type CourseStatus = z.infer<typeof courseStatusSchema>;

export const courseDeliveryModeSchema = z.enum([
  "SELF_PACED",
  "COHORT",
  "LIVE",
  "HYBRID",
]);
export type CourseDeliveryMode = z.infer<typeof courseDeliveryModeSchema>;

export const courseMetadataSchema = z
  .object({
    teaches: z.array(z.string()).optional(),
    tags: z.array(z.string()).optional(),
  })
  .catchall(z.unknown());
export type CourseMetadata = z.infer<typeof courseMetadataSchema>;

export const courseBaseItemSchema = z.object({
  id: z.string(),
  slug: z.string(),
  title: z.string(),
  summary: z.string().nullable(),
  thumbnailUrl: z.string().nullable().optional(),
  status: courseStatusSchema,
  isSequentialUnlock: z.boolean(),
  estimatedMinutes: z.number().int().nonnegative().nullable(),
  metadata: courseMetadataSchema.nullable().optional(),
  publishedAt: z.string().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
  lessonCount: z.number().int().nonnegative(),
});
export type CourseBaseItem = z.infer<typeof courseBaseItemSchema>;

export const paginationMetaSchema = z.object({
  page: z.number().int().positive(),
  limit: z.number().int().positive(),
  total: z.number().int().nonnegative(),
  totalPages: z.number().int().nonnegative(),
});
