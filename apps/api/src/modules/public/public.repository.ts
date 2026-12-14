import type { AppTx } from "@/db/app-client";
import { navRoutesTable } from "@/db/schemas";

import { and, asc, eq, isNull, or } from "drizzle-orm";

export type NavRouteRow = {
  id: string;
  tenantId: string | null;
  parentId: string | null;
  key: string;
  name: string;
  href: string;
  icon: string | null;
  exact: boolean;
  allowedRoles: string[];
  sortOrder: number;
};

export class PublicRepository {
  constructor(private readonly tx: AppTx) {}

  async findActiveNavRoutesByTenant(tenantId: string): Promise<NavRouteRow[]> {
    return this.tx
      .select({
        id: navRoutesTable.id,
        tenantId: navRoutesTable.tenantId,
        parentId: navRoutesTable.parentId,
        key: navRoutesTable.key,
        name: navRoutesTable.name,
        href: navRoutesTable.href,
        icon: navRoutesTable.icon,
        exact: navRoutesTable.exact,
        allowedRoles: navRoutesTable.allowedRoles,
        sortOrder: navRoutesTable.sortOrder,
      })
      .from(navRoutesTable)
      .where(
        and(
          eq(navRoutesTable.isActive, true),
          or(
            isNull(navRoutesTable.tenantId),
            eq(navRoutesTable.tenantId, tenantId),
          ),
        ),
      )
      .orderBy(asc(navRoutesTable.sortOrder), asc(navRoutesTable.name));
  }
}
