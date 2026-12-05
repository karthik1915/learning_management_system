import {
  boolean,
  index,
  integer,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  type AnyPgColumn,
} from "drizzle-orm/pg-core";

export const navRoutesTable = pgTable(
  "nav_routes",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    // Null = global platform route; set = tenant-specific route/override
    tenantId: uuid("tenant_id"),

    // Null = topbar parent section; set = sidebar child under that parent
    parentId: uuid("parent_id").references(
      (): AnyPgColumn => navRoutesTable.id,
      {
        onDelete: "cascade",
      },
    ),

    // Stable identifier e.g. "members", "members.all", "members.analytics"
    key: text("key").notNull(),

    name: text("name").notNull(),
    href: text("href").notNull(),
    icon: text("icon"), // Lucide icon key e.g. "users", "bar-chart-3"
    exact: boolean("exact").notNull().default(false),

    // Roles allowed to see this item e.g. ['OWNER', 'ADMIN']
    allowedRoles: text("allowed_roles").array().notNull().default([]),

    sortOrder: integer("sort_order").notNull().default(0),
    isActive: boolean("is_active").notNull().default(true),

    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    uniqueIndex("nav_routes_tenant_key_uidx").on(table.tenantId, table.key),
    index("nav_routes_parent_sort_idx").on(table.parentId, table.sortOrder),
    index("nav_routes_tenant_active_idx").on(table.tenantId, table.isActive),
  ],
);
