import { appDb } from "@/db/app-client";
import { and, eq, inArray } from "drizzle-orm";

import { tTenant, tTenantInvitation, tTenantRole } from "@/db/schemas/tenant";

import { emailTemplate } from "@/db/schemas/public";

import { generateInvitationToken } from "@/lib/invitation";

import {
  buildInvitationTemplateVars,
  interpolateTemplate,
  invitationEmailConfig,
  type InvitableMemberRole,
  type InvitationEmailTemplateVars,
} from "@/config/invitation-email";

export type MemberInvitationDetails = {
  name: string;
  email: string;
  role: InvitableMemberRole;
  expiresAt: Date;
};

export type MemberInvitationOutcome =
  | {
      email: string;
      name: string;
      role: InvitableMemberRole;
      status: "invited";
      invitationId: string;
    }
  | {
      email: string;
      name: string;
      role: InvitableMemberRole;
      status: "skipped" | "failed";
      reason: string;
    };

export type MemberInvitationResponse = {
  total: number;
  invitedCount: number;
  skippedCount: number;
  failedCount: number;
  results: MemberInvitationOutcome[];
};

export interface PreparedInvitationEmail {
  to: string;
  toName: string;
  templateKey: string;
  subject: string;
  html: string | null;
  text: string | null;
  variables: InvitationEmailTemplateVars;
}

export interface InviteMembersContext {
  tenantId: string;
  invitedByUserId: string;
  inviterName: string;
  inviterEmail: string;
  appBaseUrl: string;
  resendExisting?: boolean;
  /** Implement email transport later using the resolved subject, html/text, and variables */
  onDispatchEmail?: (email: PreparedInvitationEmail) => Promise<void> | void;
}

export async function inviteMembers(
  members: MemberInvitationDetails[],
  ctx: InviteMembersContext,
): Promise<MemberInvitationResponse> {
  if (members.length === 0) {
    return {
      total: 0,
      invitedCount: 0,
      skippedCount: 0,
      failedCount: 0,
      results: [],
    };
  }

  // 1. Load tenant, tenant roles, and active email template in parallel
  const [tenantRows, roleRows, templateRows] = await Promise.all([
    appDb
      .select({ id: tTenant.id, name: tTenant.name })
      .from(tTenant)
      .where(eq(tTenant.id, ctx.tenantId))
      .limit(1),
    appDb
      .select({ id: tTenantRole.id, key: tTenantRole.code }) // adjust `key` if column is `name` or `code`
      .from(tTenantRole)
      .where(eq(tTenantRole.tenantId, ctx.tenantId)),
    appDb
      .select()
      .from(emailTemplate)
      .where(
        and(
          eq(emailTemplate.key, invitationEmailConfig.templateKey),
          eq(emailTemplate.isActive, true),
        ),
      )
      .limit(1),
  ]);

  const tenant = tenantRows[0];
  if (!tenant) {
    throw new Error(`Tenant not found: ${ctx.tenantId}`);
  }

  const template = templateRows[0];
  const roleIdByKey = new Map<string, string>(
    roleRows.map((r) => [r.key.toUpperCase(), r.id]),
  );

  // 2. Check existing PENDING invitations for these emails in this tenant
  const normalizedEmails = Array.from(
    new Set(members.map((m) => m.email.trim().toLowerCase())),
  );

  const existingPending = await appDb
    .select({
      id: tTenantInvitation.id,
      email: tTenantInvitation.email,
    })
    .from(tTenantInvitation)
    .where(
      and(
        eq(tTenantInvitation.tenantId, ctx.tenantId),
        eq(tTenantInvitation.status, "PENDING"),
        inArray(tTenantInvitation.email, normalizedEmails),
      ),
    );

  const pendingByEmail = new Map(
    existingPending.map((row) => [row.email.toLowerCase(), row.id]),
  );

  const results: MemberInvitationOutcome[] = [];
  const seenInBatch = new Set<string>();

  for (const member of members) {
    const email = member.email.trim().toLowerCase();
    const name = member.name.trim();

    if (seenInBatch.has(email)) {
      results.push({
        email,
        name,
        role: member.role,
        status: "skipped",
        reason: "Duplicate email in request",
      });
      continue;
    }
    seenInBatch.add(email);

    const roleId = roleIdByKey.get(member.role);
    if (!roleId) {
      results.push({
        email,
        name,
        role: member.role,
        status: "failed",
        reason: `Role "${member.role}" is not configured for this tenant`,
      });
      continue;
    }

    const existingInviteId = pendingByEmail.get(email);
    if (existingInviteId && !ctx.resendExisting) {
      results.push({
        email,
        name,
        role: member.role,
        status: "skipped",
        reason: "Pending invitation already exists",
      });
      continue;
    }

    try {
      const { rawToken, tokenHash } = generateInvitationToken();

      const invitation = await appDb.transaction(async (tx) => {
        if (existingInviteId && ctx.resendExisting) {
          await tx
            .update(tTenantInvitation)
            .set({ status: "REVOKED" })
            .where(eq(tTenantInvitation.id, existingInviteId));
        }

        const [inserted] = await tx
          .insert(tTenantInvitation)
          .values({
            tenantId: ctx.tenantId,
            email,
            roleId,
            tokenHash,
            status: "PENDING",
            expiresAt: member.expiresAt,
            invitedBy: ctx.invitedByUserId,
          })
          .returning({ id: tTenantInvitation.id });

        return inserted;
      });

      const variables = buildInvitationTemplateVars({
        appBaseUrl: ctx.appBaseUrl,
        invitationId: invitation.id,
        rawToken,
        inviteeName: name,
        inviteeEmail: email,
        role: member.role,
        tenantName: tenant.name,
        inviterName: ctx.inviterName,
        inviterEmail: ctx.inviterEmail,
        expiresAt: member.expiresAt,
      });

      const varRecord = variables as unknown as Record<string, string | number>;
      const subject = interpolateTemplate(
        template?.subjectTemplate ??
          invitationEmailConfig.defaultSubjectTemplate,
        varRecord,
      );
      const html = template?.htmlTemplate
        ? interpolateTemplate(template.htmlTemplate, varRecord)
        : null;
      const text = template?.textTemplate
        ? interpolateTemplate(template.textTemplate, varRecord)
        : null;

      await ctx.onDispatchEmail?.({
        to: email,
        toName: name,
        templateKey: invitationEmailConfig.templateKey,
        subject,
        html,
        text,
        variables,
      });

      results.push({
        email,
        name,
        role: member.role,
        status: "invited",
        invitationId: invitation.id,
      });
    } catch (err) {
      results.push({
        email,
        name,
        role: member.role,
        status: "failed",
        reason:
          err instanceof Error ? err.message : "Failed to create invitation",
      });
    }
  }

  const invitedCount = results.filter((r) => r.status === "invited").length;
  const skippedCount = results.filter((r) => r.status === "skipped").length;
  const failedCount = results.filter((r) => r.status === "failed").length;

  return {
    total: results.length,
    invitedCount,
    skippedCount,
    failedCount,
    results,
  };
}
