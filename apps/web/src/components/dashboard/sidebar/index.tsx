import React from 'react'
import { FileRoutesByPath, Link } from '@tanstack/react-router'

import { SidebarLink } from './sidebar-button'

interface SidebarProps {
  children: React.ReactNode
  tenant: {
    id: string
    slug: string
    name: string
    status: string
    timezone: string
    locale: string
    logoUrl: string | null
    primaryColor: string
  }
  nav: { id: string; href: string; name: string; icon: string }[]
}

const Sidebar: React.FC<SidebarProps> = (props) => {
  return (
    <div className="grid grid-cols-[220px_1fr] h-[100dvh] overflow-hidden">
      <aside className="bg-sidebar p-4 overflow-y-auto min-h-0">
        <Link to="/app" className="font-semibold text-xl">
          {props.tenant.name}
        </Link>
        <div className="my-4 space-y-1">
          {props.nav.map((nav) => (
            <SidebarLink key={nav.id} to={nav.href} exact={nav.href === '/app'}>
              {nav.name}
            </SidebarLink>
          ))}
        </div>
      </aside>
      <main className="overflow-y-auto min-h-0">{props.children}</main>
    </div>
  )
}
export default Sidebar
