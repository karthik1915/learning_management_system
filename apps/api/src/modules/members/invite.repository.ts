import { and, desc, eq, ilike, inArray, sql } from "drizzle-orm";

import type { AppTx } from "@/db/app-client";
import {
  tTenant,
  tTenantInvitation,
  tTenantMemberProfile,
  tTenantMembership,
  tTenantRole,
} from "@/db/schemas/tenant";
import { InvitesQueryParams } from "@lms/contracts";
import { user } from "@/db/schemas";

export type NewInvitationRow = typeof tTenantInvitation.$inferInsert;

export class InvitesRepository {
  constructor(private readonly tx: AppTx) {}

  async findRoleIdsByCode(tenantId: string, codes: string[]) {
    const map = new Map<string, string>();
    if (codes.length === 0) return map;

    const rows = await this.tx
      .select({
        id: tTenantRole.id,
        code: tTenantRole.code,
      })
      .from(tTenantRole)
      .where(
        and(
          eq(tTenantRole.tenantId, tenantId),
          inArray(tTenantRole.code, codes),
        ),
      );

    for (const row of rows) {
      map.set(row.code.toUpperCase(), row.id);
    }
    return map;
  }

  async findPendingEmails(tenantId: string, emails: string[]) {
    if (emails.length === 0) return new Set<string>();

    const rows = await this.tx
      .select({ email: tTenantInvitation.email })
      .from(tTenantInvitation)
      .where(
        and(
          eq(tTenantInvitation.tenantId, tenantId),
          eq(tTenantInvitation.status, "PENDING"),
          inArray(tTenantInvitation.email, emails),
        ),
      );

    return new Set(rows.map((r) => r.email.toLowerCase()));
  }

  async insertManyChunked(rows: NewInvitationRow[], chunkSize = 100) {
    const inserted: Array<{
      id: string;
      email: string;
      roleId: string;
      status: string;
      expiresAt: Date;
      createdAt: Date;
    }> = [];

    for (let i = 0; i < rows.length; i += chunkSize) {
      const chunk = rows.slice(i, i + chunkSize);
      const batch = await this.tx
        .insert(tTenantInvitation)
        .values(chunk)
        .onConflictDoNothing({ target: tTenantInvitation.tokenHash })
        .returning({
          id: tTenantInvitation.id,
          email: tTenantInvitation.email,
          roleId: tTenantInvitation.roleId,
          status: tTenantInvitation.status,
          expiresAt: tTenantInvitation.expiresAt,
          createdAt: tTenantInvitation.createdAt,
        });

      inserted.push(...batch);
    }

    return inserted;
  }

  async list(tenantId: string, query: InvitesQueryParams) {
    const roleFilter = query.role
      ? eq(tTenantRole.code, query.role.toUpperCase())
      : undefined;

    const where = and(
      eq(tTenantInvitation.tenantId, tenantId),
      query.status ? eq(tTenantInvitation.status, query.status) : undefined,
      query.q ? ilike(tTenantInvitation.email, `%${query.q}%`) : undefined,
      roleFilter,
    );

    const [items, [{ total }]] = await Promise.all([
      this.tx
        .select({
          id: tTenantInvitation.id,
          name: tTenantInvitation.name,
          email: tTenantInvitation.email,
          roleId: tTenantInvitation.roleId,
          roleCode: tTenantRole.code,
          status: tTenantInvitation.status,
          expiresAt: tTenantInvitation.expiresAt,
          invitedBy: tTenantMemberProfile.displayName,
          acceptedAt: tTenantInvitation.acceptedAt,
          createdAt: tTenantInvitation.createdAt,
        })
        .from(tTenantInvitation)
        .leftJoin(
          tTenantRole,
          and(
            eq(tTenantRole.id, tTenantInvitation.roleId),
            eq(tTenantRole.tenantId, tTenantInvitation.tenantId),
          ),
        )
        .leftJoin(
          tTenantMembership,
          eq(tTenantMembership.userId, tTenantInvitation.invitedBy),
        )
        .leftJoin(
          tTenantMemberProfile,
          eq(tTenantMemberProfile.membershipId, tTenantMembership.id),
        )
        .where(where)
        .orderBy(desc(tTenantInvitation.createdAt))
        .limit(query.limit)
        .offset((query.page - 1) * query.limit),
      this.tx
        .select({ total: sql<number>`count(*)::int` })
        .from(tTenantInvitation)
        .leftJoin(
          tTenantRole,
          and(
            eq(tTenantRole.id, tTenantInvitation.roleId),
            eq(tTenantRole.tenantId, tTenantInvitation.tenantId),
          ),
        )
        .where(where),
    ]);

    return {
      items,
      meta: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / query.limit)),
      },
    };
  }

  async countSummary(tenantId: string) {
    const [row] = await this.tx
      .select({
        total: sql<number>`count(*)::int`,
        pending: sql<number>`count(*) filter (where ${tTenantInvitation.status} = 'PENDING')::int`,
        accepted: sql<number>`count(*) filter (where ${tTenantInvitation.status} = 'ACCEPTED')::int`,
        expired: sql<number>`count(*) filter (where ${tTenantInvitation.status} = 'EXPIRED')::int`,
        revoked: sql<number>`count(*) filter (where ${tTenantInvitation.status} = 'REVOKED')::int`,
      })
      .from(tTenantInvitation)
      .where(eq(tTenantInvitation.tenantId, tenantId));

    return (
      row ?? {
        total: 0,
        pending: 0,
        accepted: 0,
        expired: 0,
        revoked: 0,
      }
    );
  }

  async getPublicByToken(tokenHash: string) {
    const [row] = await this.tx
      .select({
        id: tTenantInvitation.id,
        name: tTenantInvitation.name,
        email: tTenantInvitation.email,
        status: tTenantInvitation.status,
        expiresAt: tTenantInvitation.expiresAt,
        createdAt: tTenantInvitation.createdAt,
        workspaceId: tTenant.id,
        workspaceName: tTenant.name,
        inviterName: tTenantMemberProfile.displayName,
        inviterAvatarUrl: tTenantMemberProfile.avatarUrl,
        roleCode: tTenantRole.code,
        roleLabel: tTenantRole.name,
        rolePermissions: sql<
          string[]
        >`coalesce(${tTenantRole.permissions}, '[]'::jsonb)`,
      })
      .from(tTenantInvitation)
      .innerJoin(tTenant, eq(tTenant.id, tTenantInvitation.tenantId))
      .innerJoin(tTenantRole, eq(tTenantRole.id, tTenantInvitation.roleId))
      .leftJoin(
        tTenantMembership,
        eq(tTenantMembership.userId, tTenantInvitation.invitedBy),
      )
      .leftJoin(
        tTenantMemberProfile,
        eq(tTenantMemberProfile.membershipId, tTenantMembership.id),
      )
      .where(eq(tTenantInvitation.tokenHash, tokenHash))
      .limit(1);

    return row ?? null;
  }

  async updateInvitation() {}
}
