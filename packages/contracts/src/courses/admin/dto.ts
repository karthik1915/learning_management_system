import { z } from "zod";
import {
  courseBaseItemSchema,
  courseStatusSchema,
  paginationMetaSchema,
} from "../base";

export const memberAvatarPreviewSchema = z.object({
  id: z.string(),
  displayName: z.string(),
  avatarUrl: z.string().nullable().optional(),
});
export type MemberAvatarPreview = z.infer<typeof memberAvatarPreviewSchema>;

export const adminCourseListItemSchema = courseBaseItemSchema.extend({
  enrolledCount: z.number().int().nonnegative(),
  enrolledStudents: z.array(memberAvatarPreviewSchema).default([]),
  assignedInstructors: z.array(memberAvatarPreviewSchema).default([]),
});
export type AdminCourseListItem = z.infer<typeof adminCourseListItemSchema>;

export const adminCourseListResponseSchema = z.object({
  items: z.array(adminCourseListItemSchema),
  meta: paginationMetaSchema,
});
export type AdminCourseListResponse = z.infer<
  typeof adminCourseListResponseSchema
>;

export const adminCourseListQuerySchema = z.object({
  status: courseStatusSchema.optional(),
  search: z.string().trim().optional(),
});
