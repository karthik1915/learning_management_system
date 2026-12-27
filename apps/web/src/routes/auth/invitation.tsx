import { SubmitEventHandler, useState } from "react";
import { Check, Loader2 } from "lucide-react";

import type { GetInvitationResponse } from "@lms/contracts";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, redirect, useNavigate } from "@tanstack/react-router";

import { Avatar, AvatarFallback, AvatarImage } from "#/components/ui/avatar";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "#/components/ui/card";
import { Input } from "#/components/ui/input";
import { Label } from "#/components/ui/label";

import { members } from "#/queries/members/index";

type InvitationSearch = {
  token?: string;
};

export const Route = createFileRoute("/auth/invitation")({
  validateSearch: (search: Record<string, unknown>): InvitationSearch => ({
    token:
      typeof search.token === "string" && search.token.trim().length > 0
        ? search.token.trim()
        : undefined,
  }),

  beforeLoad: ({ search }) => {
    if (!search.token) {
      throw redirect({ to: "/auth/login" });
    }

    return {
      invitationToken: search.token,
    };
  },

  component: RouteComponent,
});

const FALLBACK_INVITATION: GetInvitationResponse = {
  id: "",
  name: "student",
  email: "student@acme.com",
  status: "PENDING",
  expiresAt: new Date().toISOString(),
  expiresInDays: 7,
  daysRemaining: 5,
  workspace: {
    id: "",
    name: "Acme",
    logoUrl: null,
  },
  inviter: {
    name: "Priya Nair",
    email: "priya@acme.com",
    avatarUrl: null,
  },
  role: {
    code: "STUDENT",
    label: "Student",
    permissions: [
      "Access assigned courses and learning materials",
      "Submit assignments and track progress",
      "Participate in workspace discussions",
    ],
  },
};

function getInitials(name: string): string {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join("") || "IN"
  );
}

export function RouteComponent() {
  const { invitationToken } = Route.useRouteContext();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  const { data, status, error } = useQuery({
    ...members.invites.get(invitationToken),
    enabled: Boolean(invitationToken),
  });

  const acceptMutation = useMutation(members.invites.accept(queryClient));

  if (status === "pending") {
    return (
      <main className="flex min-h-svh w-full items-center justify-center bg-background px-4 py-10 text-foreground">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin" />
          <span>Loading invitation...</span>
        </div>
      </main>
    );
  }

  if (status === "error") {
    return (
      <main className="flex min-h-svh w-full items-center justify-center bg-background px-4 py-10 text-foreground">
        <Card className="w-full max-w-md border-border/80 bg-card/60 shadow-sm">
          <CardHeader>
            <CardTitle className="text-xl font-semibold tracking-tight">
              Invitation unavailable
            </CardTitle>
            <CardDescription>
              {error instanceof Error
                ? error.message
                : "This invitation link is invalid or has expired."}
            </CardDescription>
          </CardHeader>
        </Card>
      </main>
    );
  }

  const invitation: GetInvitationResponse = data;
  const inviterInitials = getInitials(invitation.inviter.name);
  const greetingName = invitation.email.split("@")[0] || "there";
  const isPending = invitation.status === "PENDING";
  const isSubmitting = acceptMutation.isPending;
  const isFormDisabled = !isPending || isSubmitting;

  const handleAccept: SubmitEventHandler<HTMLFormElement> = (e) => {
    e.preventDefault();
    setFormError(null);

    if (!isPending) return;

    if (password.length < 8) {
      setFormError("Password must be at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setFormError("Passwords do not match.");
      return;
    }

    acceptMutation.mutate(
      { token: invitationToken, password },
      {
        onSuccess: async () => {
          await queryClient.invalidateQueries({ queryKey: ["session"] });
          await navigate({ to: "/app" });
        },
      },
    );
  };

  return (
    <main className="flex min-h-svh w-full flex-col items-center justify-center gap-5 bg-background px-4 py-10 text-foreground">
      {/* Workspace Brand Header */}
      <div className="flex items-center gap-2.5">
        {invitation.workspace.logoUrl ? (
          <img
            src={invitation.workspace.logoUrl}
            alt={invitation.workspace.name}
            className="size-6 rounded-md object-cover"
          />
        ) : (
          <div className="size-6 rounded-md bg-foreground" />
        )}
        <span className="text-base font-semibold tracking-tight">
          {invitation.workspace.name}
        </span>
      </div>

      {/* Centered Invite Card */}
      <Card className="w-full max-w-md gap-0 border-border/80 bg-card/60 shadow-sm">
        <form onSubmit={handleAccept}>
          <CardHeader className="space-y-3 pb-4">
            <Avatar className="size-11 border border-border">
              <AvatarImage
                src={invitation.inviter.avatarUrl ?? ""}
                alt={invitation.inviter.name}
              />
              <AvatarFallback>{inviterInitials}</AvatarFallback>
            </Avatar>

            <div className="space-y-1.5">
              <CardTitle className="text-xl font-semibold tracking-tight">
                Hello {greetingName}, {invitation.inviter.name} invited you to{" "}
                {invitation.workspace.name}
              </CardTitle>

              <CardDescription className="flex flex-wrap items-center gap-1.5 text-sm leading-relaxed">
                <span>
                  {invitation.inviter.email ?? invitation.inviter.name} invited
                  you to join the {invitation.workspace.name} workspace as
                </span>
                <Badge variant="secondary" className="rounded-md font-medium">
                  {invitation.role.label}
                </Badge>
              </CardDescription>
            </div>
          </CardHeader>

          <CardContent className="space-y-5">
            {/* Role Capabilities Box */}
            <div className="space-y-2.5 rounded-lg border border-border/70 bg-muted/40 p-3.5">
              <p className="text-xs font-medium text-muted-foreground">
                What {invitation.role.label} can do
              </p>
              <ul className="space-y-2 text-sm text-foreground/90">
                {invitation.role.permissions.map((permission) => (
                  <li key={permission} className="flex items-start gap-2.5">
                    <Check className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                    <span>{permission}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Account & Password Setup Fields */}
            <div className="space-y-3.5">
              <div className="space-y-1.5">
                <Label htmlFor="invite-email">Email</Label>
                <Input
                  id="invite-email"
                  type="email"
                  value={invitation.email}
                  disabled
                  readOnly
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="invite-password">Password</Label>
                <Input
                  id="invite-password"
                  type="password"
                  autoComplete="new-password"
                  placeholder="Create a password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (formError) setFormError(null);
                  }}
                  disabled={isFormDisabled}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="invite-confirm-password">
                  Confirm password
                </Label>
                <Input
                  id="invite-confirm-password"
                  type="password"
                  autoComplete="new-password"
                  placeholder="Confirm your password"
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    if (formError) setFormError(null);
                  }}
                  disabled={isFormDisabled}
                />
              </div>

              {formError && (
                <p className="text-xs font-medium text-destructive">
                  {formError}
                </p>
              )}
            </div>
          </CardContent>

          <CardFooter className="mt-2 flex flex-col gap-2 pt-2">
            <Button type="submit" className="w-full" disabled={isFormDisabled}>
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 size-4 animate-spin" />
                  Accepting invite...
                </>
              ) : isPending ? (
                "Accept invite"
              ) : (
                `Invitation ${invitation.status.toLowerCase()}`
              )}
            </Button>

            <Button
              type="button"
              variant="ghost"
              className="w-full"
              disabled={isFormDisabled}
            >
              Decline
            </Button>

            <p className="pt-1 text-center text-xs leading-relaxed text-muted-foreground">
              Declining needs no reason. {invitation.inviter.name} only sees
              that you said no, nothing else.
            </p>
          </CardFooter>
        </form>
      </Card>

      {/* Footer Note */}
      <p className="max-w-md text-center text-xs leading-relaxed text-muted-foreground">
        Invites expire after {invitation.expiresInDays} days. This one has{" "}
        {invitation.daysRemaining} days left. Accepting joins you with your{" "}
        {invitation.email} account.
      </p>
    </main>
  );
}
