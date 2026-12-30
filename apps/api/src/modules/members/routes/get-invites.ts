import { Elysia, status, t } from "elysia";
import { doc } from "@/lib/openapi";
import { session } from "@/plugins/session";

import { membersService } from "../services";
import { listInvitesQuerySchema } from "@lms/contracts";

/**
 *  GET - /invite
 *  Lists tenant invitations with optional filtering and pagination.
 */
export const listInvitesRoute = new Elysia({ name: "members.invite.list" })
  .use(session)
  .get(
    "/invites",
    async ({ scope, tenantId, permissions, query }) => {
      console.log(permissions);
      if (!permissions.includes("members.manage")) {
        return status(403, { error: "FORBIDDEN" });
      }

      return scope((tx) => membersService(tx).invites.list(tenantId, query));
    },
    {
      detail: doc("People", "List tenant invitations", {
        description:
          "Returns paginated invitations from t_tenant_invitation for the active tenant. Query validation is handled in the service layer.",
        permission: "members.manage",
      }),
      query: listInvitesQuerySchema,
    },
  );
