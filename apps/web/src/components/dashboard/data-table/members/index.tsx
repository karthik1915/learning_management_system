import { DataTable } from '..'
import { coursesColumn } from './column'

import { Input } from '#/components/ui/input.tsx'

import { useQuery } from '@tanstack/react-query'
import { memberQueries } from '#/queries/members'

export const MembersTable = () => {
  const { data: membersData, status } = useQuery(memberQueries.list())

  if (status === 'pending') return <p>Loading</p>
  if (status === 'error') return <p>Error</p>

  const members = membersData.data

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Input className="max-w-[256px]" placeholder="Search members" />
        <div className="flex items-center justify-between gap-2">
          <p>Col visibility</p>
          <p>Export</p>
        </div>
      </div>
      <DataTable columns={coursesColumn} data={members} />
    </div>
  )
}
