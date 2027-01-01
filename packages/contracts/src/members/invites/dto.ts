import { z } from "zod";

export const invitationStatusSchema = z.enum([
  "PENDING",
  "ACCEPTED",
  "REVOKED",
  "EXPIRED",
]);

export const inviteItemSchema = z.object({
  email: z.email().transform((v) => v.toLowerCase()),
  name: z.string().trim().min(1).max(40).nonempty(),
  role: z.string().trim().min(1).max(20).nonempty(),
  expiresInDays: z.number().int().min(1).max(90).optional(),
});
export type InviteItemType = z.infer<typeof inviteItemSchema>;

const isoDateOrDateSchema = z.union([z.iso.datetime(), z.date()]);

export const bulkInviteRequestBodySchema = z.object({
  invites: z.array(inviteItemSchema).min(1).max(500),
  invitedBy: z.uuid(),
});

export const listInvitesQuerySchema = z.object({
  q: z.string().trim().optional(),
  status: invitationStatusSchema.optional(),
  role: z.string().trim().optional(),
  roleId: z.uuid().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export type BulkInviteRequestBody = z.infer<typeof bulkInviteRequestBodySchema>;
export type InvitesQueryParams = z.infer<typeof listInvitesQuerySchema>;

export const skippedInviteReasonSchema = z.enum([
  "UNKNOWN_ROLE",
  "DUPLICATE_IN_BATCH",
  "ALREADY_PENDING",
]);

export const skippedInviteItemSchema = z.object({
  email: z.email(),
  name: z.string(),
  reason: skippedInviteReasonSchema,
});

export const createdInviteItemSchema = z.object({
  id: z.uuid(),
  email: z.email(),
  roleId: z.uuid(),
  status: invitationStatusSchema,
  expiresAt: isoDateOrDateSchema,
  createdAt: isoDateOrDateSchema,
});

export const bulkInviteResponseSchema = z.object({
  createdCount: z.number().int().min(0),
  skippedCount: z.number().int().min(0),
  created: z.array(createdInviteItemSchema),
  skipped: z.array(skippedInviteItemSchema),
});

export type SkippedInviteReason = z.infer<typeof skippedInviteReasonSchema>;
export type SkippedInviteItem = z.infer<typeof skippedInviteItemSchema>;
export type CreatedInviteItem = z.infer<typeof createdInviteItemSchema>;
export type BulkInviteResponse = z.infer<typeof bulkInviteResponseSchema>;

export const inviteListItemSchema = z.object({
  id: z.uuid(),
  name: z.string().nonempty(),
  email: z.email(),
  roleId: z.uuid(),
  roleCode: z.string().nullable(),
  status: invitationStatusSchema,
  expiresAt: isoDateOrDateSchema,
  invitedBy: z.string().nullable(),
  acceptedAt: isoDateOrDateSchema.nullable(),
  createdAt: isoDateOrDateSchema,
});

export const invitesListMetaSchema = z.object({
  page: z.number().int().min(1),
  limit: z.number().int().min(1),
  total: z.number().int().min(0),
  totalPages: z.number().int().min(1),
});

export const invitesSummarySchema = z.object({
  total: z.number().int().min(0),
  pending: z.number().int().min(0),
  accepted: z.number().int().min(0),
  expired: z.number().int().min(0),
  revoked: z.number().int().min(0),
});

export const invitesListResponseSchema = z.object({
  invites: z.array(inviteListItemSchema),
  meta: invitesListMetaSchema,
  summary: invitesSummarySchema,
});

export type InviteListItem = z.infer<typeof inviteListItemSchema>;
export type InvitesListMeta = z.infer<typeof invitesListMetaSchema>;
export type InvitesListSummary = z.infer<typeof invitesSummarySchema>;
export type InvitesListResponse = z.infer<typeof invitesListResponseSchema>;

export const getInvitationResponseSchema = z.object({
  id: z.uuid(),
  name: z.string().nonempty(),
  email: z.email(),
  status: invitationStatusSchema,
  expiresAt: z.iso.datetime(),
  expiresInDays: z.number().int().min(0),
  daysRemaining: z.number().int().min(0),
  workspace: z.object({
    id: z.uuid(),
    name: z.string().min(1),
    logoUrl: z.url().nullable().optional(),
  }),
  inviter: z.object({
    name: z.string().min(1),
    email: z.email().nullable().optional(),
    avatarUrl: z.url().nullable().optional(),
  }),
  role: z.object({
    code: z.string().min(1),
    label: z.string().min(1),
    permissions: z.array(z.string()),
  }),
});

export type GetInvitationResponse = z.infer<typeof getInvitationResponseSchema>;
