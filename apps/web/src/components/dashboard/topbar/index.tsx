import { Link, useLocation, useRouteContext } from '@tanstack/react-router'
import { cn } from '#/lib/utils'
import { Search } from './search'
import { UserMenu } from './user-menu'
import { Icon } from '@iconify-icon/react'
import { NotificationsTrigger } from './notifications'

const Topbar = () => {
  const { me, meNav } = useRouteContext({ from: '/_authenticated/app' })
  const { pathname } = useLocation()

  const { name, email } = me.user
  const role = me.roles[0]?.name ?? ''
  const { name: tenantName } = me.tenant

  const sections = meNav?.sections ?? []

  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-border px-4">
      <div className="flex items-center gap-6">
        <Link to="/app" className="text-xl font-semibold tracking-tight">
          {tenantName}
        </Link>

        <nav aria-label="Primary sections" className="flex items-center gap-1">
          {sections.map((section: any) => {
            const isActive = section.exact
              ? pathname === section.href
              : pathname === section.href ||
                pathname.startsWith(`${section.href}/`)

            return (
              <Link
                key={section.id}
                to={section.href}
                aria-current={isActive ? 'page' : undefined}
                className={cn(
                  'inline-flex items-center gap-2 rounded-md px-3 py-1.5 font-medium transition-colors',
                  isActive
                    ? 'bg-secondary text-secondary-foreground'
                    : 'text-muted-foreground hover:bg-accent/50 hover:text-foreground',
                )}
              >
                <Icon
                  icon={section.icon}
                  width={20}
                  height={20}
                  className="shrink-0"
                />
                {section.name}
              </Link>
            )
          })}
        </nav>
      </div>

      <div className="flex items-center gap-4">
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
  )
}

export default Topbar
