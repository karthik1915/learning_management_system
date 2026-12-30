import { and, eq, gt, sql } from "drizzle-orm";
import type { AppTx } from "@/db/app-client";

import { User as BetterAuthUser } from "better-auth";
import {
  tTenantInvitation,
  tTenantMemberProfile,
  tTenantMembership,
  tTenantMembershipRole,
} from "@/db/schemas/tenant";

type InvitationType = typeof tTenantInvitation.$inferSelect;

export class OnboardRepository {
  constructor(private readonly tx: AppTx) {}

  async findPendingByTokenHash(tokenHash: string) {
    const [invitation] = await this.tx
      .select()
      .from(tTenantInvitation)
      .where(
        and(
          eq(tTenantInvitation.tokenHash, tokenHash),
          eq(tTenantInvitation.status, "PENDING"),
          gt(tTenantInvitation.expiresAt, new Date()),
        ),
      )
      .limit(1)
      .for("update");

    return invitation ?? null;
  }

  async markAccepted(invitationId: string) {
    const [invitation] = await this.tx
      .update(tTenantInvitation)
      .set({
        status: "ACCEPTED",
        acceptedAt: sql`now()`,
      })
      .where(
        and(
          eq(tTenantInvitation.id, invitationId),
          eq(tTenantInvitation.status, "PENDING"),
        ),
      )
      .returning({ id: tTenantInvitation.id });

    return invitation ?? null;
  }

  async createNewTenantMember(
    user: BetterAuthUser,
    invitation: InvitationType,
  ) {
    const auditColumns = {
      createdBy: invitation.createdBy,
      createdAt: sql`now()`,
      updatedBy: invitation.createdBy,
      updatedAt: sql`now()`,
    };

    const [createdMembership] = await this.tx
      .insert(tTenantMembership)
      .values({
        tenantId: invitation.tenantId,
        userId: user.id,
        ...auditColumns,
      })
      .returning();

    const codeResult = await this.tx.execute<{ admissionNo: string }>(sql`
      SELECT tenant.next_tenant_code(
        ${invitation.tenantId}::uuid,
        'membership',
        'AC'
      ) AS "admissionNo"
    `);
    const admissionNo = codeResult.rows[0]?.admissionNo;

    const [memberRole, membershipProfile] = await Promise.all([
      this.tx
        .insert(tTenantMembershipRole)
        .values({
          tenantId: invitation.tenantId,
          roleId: invitation.roleId,
          membershipId: createdMembership.id,
          ...auditColumns,
        })
        .returning(),

      this.tx
        .insert(tTenantMemberProfile)
        .values({
          tenantId: invitation.tenantId,
          membershipId: createdMembership.id,
          displayName: invitation.name,
          admissionNo: admissionNo,
          joinedOn: sql`CURRENT_DATE`,
          ...auditColumns,
        })
        .returning(),
    ]);

    return {
      membership: createdMembership,
      role: memberRole[0],
      profile: membershipProfile[0],
    };
  }
}
