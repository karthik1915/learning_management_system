import { and, asc, eq, ilike, isNull, or, sql } from "drizzle-orm";
import type { AppTx } from "@/db/app-client";

import {
  tTenantInvitation,
  tTenantMemberProfile,
  tTenantMembership,
  tTenantMembershipRole,
  tTenantRole,
} from "@/db/schemas";

import { user } from "@/db/schemas/auth";

const membership = tTenantMembership;
const memberProfile = tTenantMemberProfile;
const membershipRole = tTenantMembershipRole;
const tenantRole = tTenantRole;

export type MemberFilter = {
  id?: string;
  q?: string;
  status?: string;
  role?: string;
  page?: number;
  limit?: number;
};

export class MembersRepository {
  constructor(private tx: AppTx) {}

  /** The signed-in user's membership, roles and merged permissions (used by the session plugin). */
  async findContext(tenantId: string, userId: string) {
    const [member] = await this.tx
      .select({
        id: membership.id,
        status: membership.status,
        joinedAt: membership.joinedAt,
        displayName: memberProfile.displayName,
        phone: memberProfile.phone,
        admissionNo: memberProfile.admissionNo,
      })
      .from(membership)
      .leftJoin(memberProfile, eq(memberProfile.membershipId, membership.id))
      .where(
        and(
          eq(membership.tenantId, tenantId),
          eq(membership.userId, userId),
          eq(membership.status, "ACTIVE"),
          isNull(membership.effectiveEndDate),
        ),
      );
    if (!member) return null;

    const roles = await this.tx
      .select({
        code: tenantRole.code,
        name: tenantRole.name,
        permissions: tenantRole.permissions,
      })
      .from(membershipRole)
      .innerJoin(tenantRole, eq(tenantRole.id, membershipRole.roleId))
      .where(
        and(
          eq(membershipRole.membershipId, member.id),
          isNull(membershipRole.effectiveEndDate),
          isNull(tenantRole.effectiveEndDate),
        ),
      );

    return {
      member,
      roles: roles.map(({ code, name }) => ({ code, name })),
      permissions: [
        ...new Set(roles.flatMap((x) => x.permissions as string[])),
      ],
    };
  }

  /** Members with their profile and role codes. Fetches limit+1 rows to compute hasMore. */
  async find(tenantId: string, f: MemberFilter) {
    const limit = f.limit ?? 20;
    const page = f.page ?? 1;
    const rows = await this.tx
      .select({
        id: membership.id,
        userId: membership.userId,
        status: membership.status,
        joinedAt: membership.joinedAt,
        email: user.email,
        displayName: memberProfile.displayName,
        phone: memberProfile.phone,
        admissionNo: memberProfile.admissionNo,
        roles: sql<
          string[]
        >`coalesce(array_agg(distinct ${tenantRole.code}) filter (where ${tenantRole.code} is not null), '{}')`,
      })
      .from(membership)
      .innerJoin(user, eq(user.id, membership.userId))
      .leftJoin(memberProfile, eq(memberProfile.membershipId, membership.id))
      .leftJoin(
        membershipRole,
        and(
          eq(membershipRole.membershipId, membership.id),
          isNull(membershipRole.effectiveEndDate),
        ),
      )
      .leftJoin(tenantRole, eq(tenantRole.id, membershipRole.roleId))
      .where(
        and(
          eq(membership.tenantId, tenantId),
          isNull(membership.effectiveEndDate),
          f.id ? eq(membership.id, f.id) : undefined,
          f.status ? eq(membership.status, f.status) : undefined,
          f.q
            ? or(
                ilike(memberProfile.displayName, `%${f.q}%`),
                ilike(user.email, `%${f.q}%`),
              )
            : undefined,
        ),
      )
      .groupBy(membership.id, user.email, memberProfile.id)
      .having(f.role ? sql`bool_or(${tenantRole.code} = ${f.role})` : undefined)
      .orderBy(asc(memberProfile.displayName), asc(membership.joinedAt))
      .limit(limit + 1)
      .offset((page - 1) * limit);

    return {
      data: rows.slice(0, limit),
      meta: { page, limit, hasMore: rows.length > limit },
    };
  }

  async get(tenantId: string, id: string) {
    return (await this.find(tenantId, { id, limit: 1 })).data[0] ?? null;
  }

  roles(tenantId: string) {
    return this.tx
      .select({
        id: tenantRole.id,
        code: tenantRole.code,
        name: tenantRole.name,
        description: tenantRole.description,
        isSystem: tenantRole.isSystem,
        permissions: tenantRole.permissions,
      })
      .from(tenantRole)
      .where(
        and(
          eq(tenantRole.tenantId, tenantId),
          isNull(tenantRole.effectiveEndDate),
        ),
      )
      .orderBy(asc(tenantRole.code));
  }

  invitations(tenantId: string) {
    const i = tTenantInvitation;
    return this.tx
      .select({
        id: i.id,
        email: i.email,
        roleId: i.roleId,
        status: i.status,
        expiresAt: i.expiresAt,
        createdAt: i.createdAt,
      })
      .from(i)
      .where(eq(i.tenantId, tenantId))
      .orderBy(sql`${i.createdAt} desc`)
      .limit(100);
  }
}
