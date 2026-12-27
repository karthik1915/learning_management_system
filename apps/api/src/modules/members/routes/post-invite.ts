import { Elysia, status } from "elysia";
import { session } from "@/plugins/session";

import { bulkInviteRequestBodySchema } from "@lms/contracts";
import { membersService } from "../services";

export const postMemberInvite = new Elysia({
  name: "members.invite.post",
})
  .use(session)
  .post(
    "/invite",
    async ({ body, scope, tenantId, permissions }) => {
      if (!permissions.includes("members.manage")) {
        return status(403, { error: "FORBIDDEN" });
      }

      return scope((tx) =>
        membersService(tx).invites.createBulk(tenantId, body),
      );
    },
    {
      body: bulkInviteRequestBodySchema,
    },
  );
