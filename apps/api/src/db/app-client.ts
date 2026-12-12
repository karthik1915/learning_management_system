import { Pool } from "pg";
import { sql } from "drizzle-orm";
import { record } from "@elysiajs/opentelemetry";
import { drizzle } from "drizzle-orm/node-postgres";

import * as schema from "./schemas";

// Use Neon's POOLED connection string for the app.
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
export const appDb = drizzle({ client: pool, schema });

export type AppTx = Parameters<Parameters<typeof appDb.transaction>[0]>[0];

/**
 * Runs `fn` in a short transaction scoped to one tenant. Sets the session variables that
 * RLS (app.tenant_id) and the audit triggers (app.user_id) read. `true` = transaction-local,
 * which is what Neon's transaction-mode pooler requires.
 */
export const withTenant = <T>(
  tenantId: string,
  userId: string,
  fn: (tx: AppTx) => Promise<T>,
) =>
  record(
    "appDb.tenant_tx",
    { attributes: { "appDb.system": "postgresql", "tenant.id": tenantId } },
    () =>
      appDb.transaction(async (tx) => {
        await tx.execute(
          sql`select set_config('app.tenant_id', ${tenantId}, true), set_config('app.user_id', ${userId}, true)`,
        );
        return fn(tx);
      }),
  );
