import z from "zod";

export const membersQuerySchema = z.object({
  q: z.string().trim().optional(),
  status: z.string().optional(),
  role: z.string().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export type MembersQueryParams = z.infer<typeof membersQuerySchema>;
