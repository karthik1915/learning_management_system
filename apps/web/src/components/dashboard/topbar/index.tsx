import { Link, useLocation, useRouteContext } from "@tanstack/react-router";
import { Icon } from "@iconify-icon/react";
import { Search } from "./search";
import { UserMenu } from "./user-menu";
import { NotificationsTrigger } from "./notifications";
import { GooeyNav } from "../blocks/gooey-nav";

const Topbar = () => {
  const { me, meNav } = useRouteContext({ from: "/_authenticated/app" });
  const { pathname } = useLocation();

  const { name, email } = me.user;
  const role = me.roles[0]?.name ?? "";
  const { name: tenantName } = me.tenant;

  const sections = meNav?.sections ?? [];

  const activeIndex = sections.findIndex((section: any) =>
    section.exact
      ? pathname === section.href
      : pathname === section.href || pathname.startsWith(`${section.href}/`),
  );

  const navItems = sections.map((section: any) => ({
    label: section.name,
    href: section.href,
    icon: (
      <Icon icon={section.icon} width={20} height={20} className="shrink-0" />
    ),
  }));

  return (
    <header className="grid h-14 shrink-0 grid-cols-[1fr_auto_1fr] items-center gap-4 border-b border-border px-4">
      <div className="flex items-center justify-start">
        <Link
          to="/app"
          className="truncate text-xl font-semibold tracking-tight"
        >
          {tenantName}
        </Link>
      </div>

      <div className="flex items-center justify-center">
        {navItems.length > 0 && (
          <GooeyNav
            aria-label="Primary sections"
            items={navItems}
            value={activeIndex === -1 ? 0 : activeIndex}
            size="md"
            activeColor="var(--primary)"
            activeLabelColor="var(--primary-foreground)"
          />
        )}
      </div>

      <div className="flex items-center justify-end gap-4">
        <Search />
        <NotificationsTrigger />
        <UserMenu
          user={{
            name,
            email,
            role,
            avatarUrl: me.tenant?.logoUrl ?? null,
          }}
        />
      </div>
    </header>
  );
};

export default Topbar;
