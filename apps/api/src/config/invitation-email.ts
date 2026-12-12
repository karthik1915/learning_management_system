import type { EmailTemplateVariableMeta } from "@/db/schemas/public";

export type InvitableMemberRole = "STUDENT" | "INSTRUCTOR";

export interface InvitationEmailTemplateVars {
  appName: string;
  tenantName: string;
  tenantLogoUrl: string;
  inviteeName: string;
  inviteeEmail: string;
  role: InvitableMemberRole;
  roleLabel: string;
  inviterName: string;
  inviterEmail: string;
  invitationId: string;
  acceptUrl: string;
  expiresAt: string;
  expiresInHours: number;
  supportEmail: string;
}

export const INVITATION_EMAIL_TEMPLATE_KEY = "TENANT_MEMBER_INVITATION";

export const INVITATION_EMAIL_VARIABLE_DEFS: EmailTemplateVariableMeta[] = [
  { key: "appName", description: "Platform display name", required: true },
  {
    key: "tenantName",
    description: "Workspace / institution name",
    required: true,
  },
  {
    key: "tenantLogoUrl",
    description: "Workspace logo URL",
    required: false,
    defaultValue: "",
  },
  {
    key: "inviteeName",
    description: "Invited member full name",
    required: true,
  },
  { key: "inviteeEmail", description: "Invited member email", required: true },
  {
    key: "role",
    description: "Raw role key (STUDENT | INSTRUCTOR)",
    required: true,
  },
  {
    key: "roleLabel",
    description: "Human-readable role label",
    required: true,
  },
  {
    key: "inviterName",
    description: "Admin/owner who sent the invite",
    required: true,
  },
  { key: "inviterEmail", description: "Inviter email address", required: true },
  {
    key: "invitationId",
    description: "t_tenant_invitation UUID",
    required: true,
  },
  {
    key: "acceptUrl",
    description: "Full invitation acceptance URL with raw token",
    required: true,
  },
  { key: "expiresAt", description: "ISO expiration timestamp", required: true },
  {
    key: "expiresInHours",
    description: "Hours until invitation expires",
    required: true,
  },
  {
    key: "supportEmail",
    description: "Support contact email",
    required: false,
  },
];

export const invitationEmailConfig = {
  templateKey: INVITATION_EMAIL_TEMPLATE_KEY,
  defaultSubjectTemplate:
    "You're invited to join {{tenantName}} on {{appName}}",
  defaultExpirationHours: 48,
  acceptPath: "/accept-invite",
  defaults: {
    appName: process.env.APP_NAME ?? "LMS Platform",
    tenantLogoUrl: process.env.APP_LOGO_URL ?? "",
    supportEmail: process.env.SUPPORT_EMAIL ?? "support@example.com",
  },
  roleLabels: {
    STUDENT: "Student",
    INSTRUCTOR: "Instructor",
  } satisfies Record<InvitableMemberRole, string>,
} as const;

export function buildInvitationTemplateVars(input: {
  appBaseUrl: string;
  invitationId: string;
  rawToken: string;
  inviteeName: string;
  inviteeEmail: string;
  role: InvitableMemberRole;
  tenantName: string;
  tenantLogoUrl?: string | null;
  inviterName: string;
  inviterEmail: string;
  expiresAt: Date;
}): InvitationEmailTemplateVars {
  const base = input.appBaseUrl.replace(/\/$/, "");
  const acceptUrl = `${base}${invitationEmailConfig.acceptPath}?token=${encodeURIComponent(input.rawToken)}`;
  const remainingMs = Math.max(0, input.expiresAt.getTime() - Date.now());
  const expiresInHours = Math.max(
    1,
    Math.round(remainingMs / (1000 * 60 * 60)),
  );

  return {
    appName: invitationEmailConfig.defaults.appName,
    tenantName: input.tenantName,
    tenantLogoUrl:
      input.tenantLogoUrl ?? invitationEmailConfig.defaults.tenantLogoUrl,
    inviteeName: input.inviteeName,
    inviteeEmail: input.inviteeEmail,
    role: input.role,
    roleLabel: invitationEmailConfig.roleLabels[input.role],
    inviterName: input.inviterName,
    inviterEmail: input.inviterEmail,
    invitationId: input.invitationId,
    acceptUrl,
    expiresAt: input.expiresAt.toISOString(),
    expiresInHours,
    supportEmail: invitationEmailConfig.defaults.supportEmail,
  };
}

export function interpolateTemplate(
  template: string,
  variables: Record<string, string | number>,
): string {
  return template.replace(/\{\{\s*(\w+)\s*\}\}/g, (_, key: string) => {
    const val = variables[key];
    return val !== undefined && val !== null ? String(val) : "";
  });
}
