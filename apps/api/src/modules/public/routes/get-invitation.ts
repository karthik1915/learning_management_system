import { Elysia, status, t } from "elysia";
import { doc } from "@/lib/openapi";

import { appDb } from "@/db/app-client";
import { membersService } from "@/modules/members/services";

/**
 *  GET - /public/get-invitation
 *  Returns invitation preview details for a token without requiring tenant auth.
 */
export const getPublicInvitationRoute = new Elysia({
  name: "members.invite.public.get",
}).get(
  "/get-invitation",
  async ({ query }) => {
    const token = query.token.trim();

    if (!token) {
      return status(400, { error: "INVITATION_TOKEN_REQUIRED" });
    }

    const invitation = await appDb.transaction((tx) =>
      membersService(tx).invites.getInvitation(token),
    );

    if (!invitation) {
      return status(404, { error: "INVITATION_NOT_FOUND" });
    }

    return invitation;
  },
  {
    detail: doc("People", "Get invitation details by token", {
      description:
        "Public endpoint used by /auth/invitation to preview workspace, role, email, and expiration status for a token.",
    }),
    query: t.Object({
      token: t.String({ minLength: 1 }),
    }),
  },
);
