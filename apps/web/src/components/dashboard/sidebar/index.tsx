import React from 'react'
import { useLocation, useRouteContext } from '@tanstack/react-router'
import { SidebarLink } from './sidebar-button'

interface SidebarProps {
  children: React.ReactNode
}

function isSectionMatch(pathname: string, href: string, exact?: boolean) {
  if (exact) return pathname === href
  return pathname === href || pathname.startsWith(`${href}/`)
}

const Sidebar: React.FC<SidebarProps> = ({ children }) => {
  const { meNav } = useRouteContext({ from: '/_authenticated/app' })
  const { pathname } = useLocation()

  const sections = meNav?.sections ?? []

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
    sections[0]

  const sidebarItems = activeSection?.items ?? []

  return (
    <div className="grid min-h-0 flex-1 grid-cols-[180px_1fr] overflow-hidden">
      <aside className="min-h-0 overflow-y-auto border-r border-border p-4">
        {activeSection ? (
          <div className="space-y-2">
            <div className="space-y-1">
              {sidebarItems.map((item: any) => (
                <SidebarLink
                  key={item.id}
                  to={item.href}
                  exact={item.exact ?? item.href === '/app'}
                >
                  {item.name}
                </SidebarLink>
              ))}
            </div>
          </div>
        ) : null}
      </aside>

      <main className="min-h-0 overflow-y-auto p-4 pt-2">{children}</main>
    </div>
  )
}

export default Sidebar
