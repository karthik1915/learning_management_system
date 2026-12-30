import { createHash, randomBytes } from "node:crypto";
import {
  bulkInviteResponseSchema,
  GetInvitationResponse,
  getInvitationResponseSchema,
  invitesListResponseSchema,
  type BulkInviteRequestBody,
  type InvitesQueryParams,
} from "@lms/contracts";

import { InvitesRepository, type NewInvitationRow } from "../invite.repository";
import { OnboardRepository } from "../onboard.repository";

function generateTokenPair(): { rawToken: string; tokenHash: string } {
  const rawToken = randomBytes(32).toString("base64url");
  const tokenHash = createHash("sha256").update(rawToken).digest("hex");
  return { rawToken, tokenHash };
}

const MS_PER_DAY = 24 * 60 * 60 * 1000;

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
    };

    const parsed = invitesListResponseSchema.safeParse(payload);
    if (parsed.error) {
      throw new Error(parsed.error.name, { cause: parsed.error.cause });
    }

    return parsed.data;
  }

  async createBulk(tenantId: string, body: BulkInviteRequestBody) {
    const roleCodes = [
      ...new Set(body.invites.map((i) => i.role.toUpperCase())),
    ];
    const emails = [...new Set(body.invites.map((i) => i.email))];

    const [roleMap, pendingEmails] = await Promise.all([
      this.repo.findRoleIdsByCode(tenantId, roleCodes),
      this.repo.findPendingEmails(tenantId, emails),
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
        name: invite.name,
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

  async getInvitation(token: string): Promise<GetInvitationResponse> {
    const normalizedToken = token.trim();

    const row = await this.repo.getPublicByToken(normalizedToken);
    if (!row) {
      throw new Error("Invitation Not found");
    }

    const now = Date.now();
    const expiresAtDate =
      row.expiresAt instanceof Date ? row.expiresAt : new Date(row.expiresAt);
    const createdAtDate =
      row.createdAt instanceof Date ? row.createdAt : new Date(row.createdAt);

    const effectiveStatus =
      row.status === "PENDING" && expiresAtDate.getTime() <= now
        ? "EXPIRED"
        : row.status;

    const expiresInDays = Math.max(
      1,
      Math.round(
        (expiresAtDate.getTime() - createdAtDate.getTime()) / MS_PER_DAY,
      ),
    );
    const daysRemaining = Math.max(
      0,
      Math.ceil((expiresAtDate.getTime() - now) / MS_PER_DAY),
    );

    const payload = {
      id: row.id,
      name: row.name,
      email: row.email,
      status: effectiveStatus,
      expiresAt: expiresAtDate.toISOString(),
      expiresInDays,
      daysRemaining,
      workspace: {
        id: row.workspaceId,
        name: row.workspaceName,
        logoUrl: null,
      },
      inviter: {
        name: row.inviterName ?? "Workspace Admin",
        email: null,
        avatarUrl: row.inviterAvatarUrl ?? null,
      },
      role: {
        code: row.roleCode,
        label: row.roleLabel ?? row.roleCode,
        permissions: Array.isArray(row.rolePermissions)
          ? row.rolePermissions
          : [],
      },
    };

    const parsed = getInvitationResponseSchema.safeParse(payload);
    if (!parsed.success) {
      throw new Error(parsed.error.name);
    }

    return parsed.data;
  }
}
