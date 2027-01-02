import { z } from "zod";
import {
  courseBaseItemSchema,
  courseDeliveryModeSchema,
  courseLevelSchema,
  courseLessonBaseSchema,
  progressStatusSchema,
} from "./base";
import { memberAvatarPreviewSchema } from "./admin/dto";

export const courseInstructorSummarySchema = z.object({
  membershipId: z.string(),
  displayName: z.string().nullable().optional(),
  avatarUrl: z.string().nullable().optional(),
  isPrimary: z.boolean(),
  canEdit: z.boolean(),
});
export type CourseInstructorSummary = z.infer<
  typeof courseInstructorSummarySchema
>;

export const courseViewerEnrollmentSchema = z.object({
  id: z.string(),
  status: z.string().optional(),
  enrolledAt: z.string().nullable().optional(),
  dueDate: z.string().nullable().optional(),
  startedAt: z.string().nullable().optional(),
  lastAccessedAt: z.string().nullable().optional(),
  completedAt: z.string().nullable().optional(),
  progressPercent: z.number().min(0).max(100),
  completedLessons: z.number().int().nonnegative(),
  totalLessons: z.number().int().nonnegative(),
});
export type CourseViewerEnrollment = z.infer<
  typeof courseViewerEnrollmentSchema
>;

export const courseViewerStateSchema = z.object({
  role: z.union([z.enum(["ADMIN", "INSTRUCTOR", "STUDENT"]), z.string()]),
  canEdit: z.boolean(),
  enrollment: courseViewerEnrollmentSchema.nullable(),
});
export type CourseViewerState = z.infer<typeof courseViewerStateSchema>;

export const courseMetadataSchema = z
  .object({
    tags: z.array(z.string()).optional(),
    categories: z.array(z.string()).optional(),
  })
  .catchall(z.unknown());
export type CourseMetadata = z.infer<typeof courseMetadataSchema>;

export const courseDetailItemSchema = courseBaseItemSchema.extend({
  description: z.string().nullable(),
  thumbnailUrl: z.string().nullable(),
  level: z.union([courseLevelSchema, z.string()]).nullable(),
  deliveryMode: z.union([courseDeliveryModeSchema, z.string()]).nullable(),
  progressPercentage: z.number().min(0).max(100).nullable(),
  metadata: courseMetadataSchema.nullable(),
  settings: z.record(z.string(), z.unknown()),
  enrolledCount: z.number().int().nonnegative(),
  enrolledPreview: z.array(memberAvatarPreviewSchema),
  instructors: z.array(courseInstructorSummarySchema),
  lessons: z.array(courseLessonBaseSchema).optional(),
});
export type CourseDetailItem = z.infer<typeof courseDetailItemSchema>;

export const courseDetailResponseSchema = z.object({
  course: courseDetailItemSchema,
  viewer: courseViewerStateSchema,
});
export type CourseDetailResponse = z.infer<typeof courseDetailResponseSchema>;

export { progressStatusSchema };
