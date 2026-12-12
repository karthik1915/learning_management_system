import { useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { createFileRoute, Link } from '@tanstack/react-router'
import {
  ArrowRight,
  BookOpen,
  FileSpreadsheet,
  GraduationCap,
  ShieldCheck,
  UserCheck,
  Users3,
} from '@keyline-icons/react'

import { MembersTable } from '#/components/dashboard/data-table/members/index.tsx'
import { Button, buttonVariants } from '#/components/ui/button.tsx'
import { cn } from '#/lib/utils'
import { memberQueries } from '#/queries/members.ts'

export const Route = createFileRoute('/_authenticated/app/members/')({
  component: RouteComponent,
})

type MemberKpi = {
  id: string
  audience: string
  name: string
  total: number
  change: number
  icon: React.ReactNode
}

function compact(n: number) {
  return new Intl.NumberFormat('en-US', {
    notation: 'compact',
    maximumFractionDigits: 2,
  }).format(n)
}

function count(n: number, signed = false) {
  const formatted = new Intl.NumberFormat('en-US').format(Math.abs(n))
  if (!signed) return formatted
  return `${n >= 0 ? '+' : '-'}${formatted}`
}

function Delta({ value }: { value: number }) {
  const positive = value >= 0
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-md px-1.5 py-0.5 text-xs font-medium tabular-nums',
        positive
          ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
          : 'bg-rose-500/10 text-rose-700 dark:text-rose-400',
      )}
    >
      {positive ? '+' : ''}
      {value.toFixed(2)}%
    </span>
  )
}

function MemberKpiCard({
  kpi: k,
  range = 30,
  onOpen,
}: {
  kpi: MemberKpi
  range?: number
  onOpen: () => void
}) {
  const before = k.total - k.change

  return (
    <article className="group flex min-w-0 flex-col rounded-[13px] border border-border/70 bg-muted/70 p-2.5 pb-0 transition-colors hover:border-foreground/15 dark:bg-muted/40">
      <div className="flex h-[75px] items-center gap-3 rounded-[10px] border border-border/60 bg-card ps-[8px] pe-[11px] shadow-[0_1px_2px_rgb(0_0_0/0.03)]">
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm leading-5 text-muted-foreground pt-1">
            {k.audience}
          </p>
          <p className="mt-[5px] flex items-center gap-[11px]">
            <span className="text-2xl font-semibold tabular-nums">
              {compact(k.total)}
            </span>
            <Delta value={before ? (k.change / before) * 100 : 0} />
          </p>
        </div>
        <span className="grid size-9 shrink-0 place-items-center rounded-[8px] border border-border/70 bg-card text-foreground shadow-[0_1px_2px_rgb(0_0_0/0.04)]">
          {k.icon}
          <span className="sr-only">{k.name}</span>
        </span>
      </div>

      <div className="flex h-[49px] items-center gap-2 ps-[7px] pe-0.5 pt-[11px]">
        <p className="min-w-0 flex-1 truncate text-[15px] leading-5 text-muted-foreground">
          <span className="font-semibold text-foreground tabular-nums">
            {count(k.change, true)}
          </span>{' '}
          vs last {String(range).padStart(2, '0')} days
        </p>
        <Button
          type="button"
          aria-label={`Filter table by ${k.name}`}
          onClick={onOpen}
          variant={'ghost'}
        >
          <ArrowRight className="size-4 text-muted-foreground" aria-hidden />
        </Button>
      </div>
    </article>
  )
}

function RouteComponent() {
  const { data: membersData, status } = useQuery(memberQueries.list())

  // Void placeholder until table filter state is wired
  const handleApplyFilter = (filterKey: string): void => {
    void filterKey
  }

  const handleExportMembers = (): void => {
    void membersData
  }

  const kpis = useMemo<MemberKpi[]>(() => {
    const list = membersData?.data ?? []
    const totalCount = list.length
    const activeCount = list.filter((m) => m.status === 'ACTIVE').length
    const studentCount = list.filter((m) => m.roles?.includes('STUDENT')).length
    const staffCount = list.filter(
      (m) => m.roles?.includes('INSTRUCTOR') || m.roles?.includes('ADMIN'),
    ).length

    return [
      {
        id: 'ALL',
        audience: 'Total Members',
        name: 'All Members',
        total: totalCount,
        change: 12,
        icon: <Users3 className="size-[19px]" aria-hidden />,
      },
      {
        id: 'ACTIVE',
        audience: 'Active Accounts',
        name: 'Active Members',
        total: activeCount,
        change: 8,
        icon: <UserCheck className="size-[19px]" aria-hidden />,
      },
      {
        id: 'STUDENT',
        audience: 'Students',
        name: 'Students',
        total: studentCount,
        change: 10,
        icon: <GraduationCap className="size-[19px]" aria-hidden />,
      },
      {
        id: 'STAFF',
        audience: 'Instructors & Staff',
        name: 'Instructors & Staff',
        total: staffCount,
        change: 2,
        icon: <ShieldCheck className="size-[19px]" aria-hidden />,
      },
    ]
  }, [membersData])

  if (status === 'pending') return <div className="p-4">Loading...</div>
  if (status === 'error') return <div className="p-4">Error</div>

  return (
    <section
      id="members-section"
      className="@container min-h-full w-full p-4 font-sans text-foreground"
    >
      {/* Header */}
      <header
        id="members-header"
        className="flex flex-wrap items-center justify-between gap-4"
      >
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Academy Members
          </h1>
          <p className="text-sm text-muted-foreground">
            View workspace members, filter by role or status, and export rosters
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            className={buttonVariants({ variant: 'outline' })}
            to="/app/members/invites"
          >
            <BookOpen className="size-4" aria-hidden />
            Manage Invites
          </Link>

          <Button variant="outline" onClick={handleExportMembers}>
            <FileSpreadsheet /> Export Members
          </Button>
        </div>
      </header>

      {/* 4 KPI Cards (Nested card shell matching screenshot) */}
      <div className="mt-4 grid grid-cols-1 gap-4 @xl:grid-cols-2 @5xl:grid-cols-4">
        {kpis.map((kpi) => (
          <MemberKpiCard
            key={kpi.id}
            kpi={kpi}
            range={30}
            onOpen={() => handleApplyFilter(kpi.id)}
          />
        ))}
      </div>

      {/* Vertical Stack: Search -> Filters -> Table */}
      <div className="mt-4 flex flex-col gap-4">
        <main id="members-main" className="min-w-0">
          <MembersTable data={membersData.data} />
        </main>
      </div>
    </section>
  )
}
