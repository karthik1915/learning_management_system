import { createHash, randomBytes } from "node:crypto";
import {
  bulkInviteResponseSchema,
  invitesListResponseSchema,
  type BulkInviteRequest,
  type InvitesQueryParams,
} from "@lms/contracts";

import { InvitesRepository, type NewInvitationRow } from "../invite.repository";

function generateTokenPair() {
  const rawToken = randomBytes(32).toString("base64url");
  const tokenHash = createHash("sha256").update(rawToken).digest("hex");
  return { rawToken, tokenHash };
}

export class InvitesService {
  constructor(private readonly repo: InvitesRepository) {}

  async list(tenantId: string, filters: InvitesQueryParams) {
    const [result, summary] = await Promise.all([
      this.repo.list(tenantId, filters),
      this.repo.countSummary(tenantId),
    ]);

    const payload = {
      invites: result.items,
      meta: result.meta,
      summary,
    }

    const parsed = invitesListResponseSchema.safeParse(payload)
    if (parsed.error) {
      throw new Error(parsed.error.name, {cause:parsed.error.cause})
    }

    return parsed.data;
  }

  async createBulk(
    tenantId: string,
    body: BulkInviteRequest
  ) {
    const roleCodes = [...new Set(body.invites.map((i) => i.role.toUpperCase()))];
    const emails = [...new Set(body.invites.map((i) => i.email))];

    const [roleMap, pendingEmails, summary] = await Promise.all([
      this.repo.findRoleIdsByCode(tenantId, roleCodes),
      this.repo.findPendingEmails(tenantId, emails),
      this.repo.countSummary(tenantId)
    ]);

    const seenInBatch = new Set<string>();
    const rows: NewInvitationRow[] = [];
    const skipped: Array<{
      email: string;
      reason: "UNKNOWN_ROLE" | "DUPLICATE_IN_BATCH" | "ALREADY_PENDING";
    }> = [];

    for (const invite of body.invites) {
      const roleId = roleMap.get(invite.role.toUpperCase());
      if (!roleId) {
        skipped.push({ email: invite.email, reason: "UNKNOWN_ROLE" });
        continue;
      }

      if (seenInBatch.has(invite.email)) {
        skipped.push({ email: invite.email, reason: "DUPLICATE_IN_BATCH" });
        continue;
      }

      if (pendingEmails.has(invite.email)) {
        skipped.push({ email: invite.email, reason: "ALREADY_PENDING" });
        continue;
      }

      seenInBatch.add(invite.email);
      const { tokenHash } = generateTokenPair();
      const days = invite.expiresInDays ?? 7;

      rows.push({
        tenantId: tenantId,
        email: invite.email,
        roleId,
        tokenHash,
        status: "PENDING",
        expiresAt: new Date(Date.now() + days * 24 * 60 * 60 * 1000),
        invitedBy: body.invitedBy,
      });
    }

    const created = await this.repo.insertManyChunked(rows);
    const payload = {
       createdCount: created.length,
       skippedCount: skipped.length,
       created,
       skipped,
     };

     const parsed = bulkInviteResponseSchema.safeParse(payload);
     if (!parsed.success) {
       throw new Error(parsed.error.message);
     }

     return parsed.data;
  }



}
