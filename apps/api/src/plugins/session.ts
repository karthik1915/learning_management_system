import { auth } from "@/lib/auth";
import { sql } from "drizzle-orm";

import { Elysia, status } from "elysia";
import { setAttributes } from "@elysiajs/opentelemetry";

import { appDb, withTenant, type AppTx } from "@/db/app-client";
import { MembersRepository } from "@/modules/members/members.repository";

/**
 * Every route behind this plugin requires a signed-in user who is an active member of a tenant.
 * Resolves: user, tenantId, member, roles, permissions, and `scope(fn)` which runs `fn` in a
 * tenant-scoped transaction (RLS + audit variables set). No macros.
 */
export const session = new Elysia({ name: "session" }).resolve(
  { as: "scoped" },
  async ({ request }) => {
    const session = await auth.api.getSession({ headers: request.headers });
    if (!session) return status(401, { error: "UNAUTHORIZED" });

    // RLS hides memberships until a tenant is set, so this one lookup is a SECURITY DEFINER function.
    const { rows } = await appDb.execute<{ id: string | null }>(
      sql`select tenant.find_tenant_id_for_user(${session.user.id}) as id`,
    );
    const tenantId = rows[0]?.id;
    if (!tenantId) return status(403, { error: "NO_TENANT_MEMBERSHIP" });

    const scope = <T>(fn: (tx: AppTx) => Promise<T>) =>
      withTenant(tenantId, session.user.id, fn);

    // Returns the membership context for the current user
    // The membership should be ACTIVE and not have an effective end date. If the user is not a member of the tenant, returns null.
    const access = await scope((tx) =>
      new MembersRepository(tx).findContext(tenantId, session.user.id),
    );

    if (!access) return status(403, { error: "NO_TENANT_MEMBERSHIP" });

    setAttributes({ "enduser.id": session.user.id, "tenant.id": tenantId }); // searchable in SigNoz
    return { user: session.user, tenantId, scope, ...access };
  },
);
