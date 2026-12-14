import type { AppTx } from "@/db/app-client";
import { PublicRepository, type NavRouteRow } from "./public.repository";

export interface ResolvedNavLink {
  id: string;
  key: string;
  name: string;
  href: string;
  icon: string | null;
  exact: boolean;
}

export interface ResolvedNavSection extends ResolvedNavLink {
  items: ResolvedNavLink[];
}

export class PublicService {
  private readonly repo: PublicRepository;

  constructor(tx: AppTx) {
    this.repo = new PublicRepository(tx);
  }

  async getAppliedNavRoutes(params: {
    tenantId: string;
    roles: string[];
  }): Promise<ResolvedNavSection[]> {
    const rows = await this.repo.findActiveNavRoutesByTenant(params.tenantId);

    console.log(rows);

    // Tenant-specific rows override global defaults sharing the same `key`
    const byKey = new Map<string, NavRouteRow>();
    for (const row of rows) {
      const existing = byKey.get(row.key);
      if (!existing || (existing.tenantId === null && row.tenantId !== null)) {
        byKey.set(row.key, row);
      }
    }

    const roleSet = new Set(params.roles);
    const permitted = Array.from(byKey.values()).filter((row) =>
      row.allowedRoles.some((r) => roleSet.has(r)),
    );

    const parents = permitted
      .filter((row) => row.parentId === null)
      .sort((a, b) => a.sortOrder - b.sortOrder);

    const childrenByParent = new Map<string, NavRouteRow[]>();
    for (const row of permitted) {
      if (!row.parentId) continue;
      const list = childrenByParent.get(row.parentId) ?? [];
      list.push(row);
      childrenByParent.set(row.parentId, list);
    }

    return parents.map((parent) => {
      const children = (childrenByParent.get(parent.id) ?? []).sort(
        (a, b) => a.sortOrder - b.sortOrder,
      );

      return {
        id: parent.id,
        key: parent.key,
        name: parent.name,
        href: parent.href,
        icon: parent.icon,
        exact: parent.exact,
        items: children.map((child) => ({
          id: child.id,
          key: child.key,
          name: child.name,
          href: child.href,
          icon: child.icon,
          exact: child.exact,
        })),
      };
    });
  }
}

export const publicService = (tx: AppTx) => new PublicService(tx);
