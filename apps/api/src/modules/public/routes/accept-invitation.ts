import { Elysia, status, t } from "elysia";
import { doc } from "@/lib/openapi";

import { appDb } from "@/db/app-client";
import { membersService } from "@/modules/members/services";

/**
 *  POST - /public/accept-invitation
 *  Accepts a workspace invitation using a token and sets the user's password.
 */
export const postAcceptInvitation = new Elysia({
  name: "members.invite.public.accept",
}).post(
  "/accept-invitation",
  async ({ body, set }) => {
    const token = body.token.trim();

    if (!token) {
      return status(400, { error: "INVITATION_TOKEN_REQUIRED" });
    }

    const result = await appDb.transaction((tx) =>
      membersService(tx).onboard.onboard({
        token,
        password: body.password,
      }),
    );

    if (!result) {
      return status(404, { error: "INVITATION_NOT_FOUND" });
    }

    const setCookies = result.headers.getSetCookie();
    if (setCookies.length > 0) {
      set.headers["set-cookie"] = setCookies;
    }

    return { success: true };
  },
  {
    detail: doc("People", "Accept invitation by token", {
      description:
        "Public endpoint used by /auth/invitation to redeem a pending invitation token, create or link the account with a password, and attach the workspace membership.",
    }),
    body: t.Object({
      token: t.String({ minLength: 1 }),
      password: t.String({
        minLength: 8,
        error: "Password must be minimum of 8 characters",
      }),
    }),
  },
);
