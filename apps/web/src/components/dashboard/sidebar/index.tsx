import React from "react";
import { useLocation, useRouteContext } from "@tanstack/react-router";
import { SidebarLink } from "./sidebar-button";
import { Icon } from "@iconify-icon/react";

interface SidebarProps {
  children: React.ReactNode;
}

function normalizePath(path: string) {
  if (path.length > 1 && path.endsWith("/")) {
    return path.slice(0, -1);
  }
  return path;
}

function isSectionMatch(pathname: string, href: string, exact?: boolean) {
  const current = normalizePath(pathname);
  const target = normalizePath(href);
  if (exact || target === "/app") return current === target;
  return current === target || current.startsWith(`${target}/`);
}

const Sidebar: React.FC<SidebarProps> = ({ children }) => {
  const { meNav } = useRouteContext({ from: "/_authenticated/app" });
  const { pathname } = useLocation();

  const sections = meNav?.sections ?? [];

  // Match the active topbar section from the current route path
  const activeSection =
    sections.find((section: any) =>
      isSectionMatch(pathname, section.href, section.exact),
    ) ??
    sections.find((section: any) =>
      section.items.some((item: any) =>
        isSectionMatch(pathname, item.href, item.exact),
      ),
    ) ??
    sections[0];

  const sidebarItems = activeSection?.items ?? [];

  return (
    <div className="grid min-h-0 flex-1 grid-cols-[180px_1fr] overflow-hidden">
      <aside className="min-h-0 overflow-y-auto border-r border-border p-2 ">
        {activeSection ? (
          <div className="space-y-2">
            {sidebarItems.map((item: any) => {
              const isExact = Boolean(item.exact) || item.href === "/app";
              return (
                <SidebarLink key={item.id} to={item.href} exact={isExact}>
                  <Icon
                    icon={item.icon}
                    width={20}
                    height={20}
                    className="shrink-0"
                  />
                  {item.name}
                </SidebarLink>
              );
            })}
          </div>
        ) : null}
      </aside>

      <main className="min-h-0 overflow-y-auto scrollbar-gutter-stable">
        {children}
      </main>
    </div>
  );
};

export default Sidebar;
