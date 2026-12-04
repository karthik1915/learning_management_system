import { ColumnDef } from '@tanstack/react-table'
import { features } from '../data-table-features'

import { CourseListItem } from '@lms/types/courses'
import { Link } from '@tanstack/react-router'
import { buttonVariants } from '#/components/ui/button.tsx'
import { ChartBar, ExternalLink, EyeIcon, Pencil } from 'lucide-react'

export const coursesColumn: Array<ColumnDef<typeof features, CourseListItem>> =
  [
    {
      accessorKey: 'title',
      header: 'Title',
    },
    {
      id: 'enrolledCount',
      header: 'Enrollment',
      cell: ({ row }) => {
        return (
          <div className="flex items-center justify-start gap-2">
            <p>{row.original.enrolledCount}</p>
            <Link to={'/app/members'}>
              {/* Later need to filter the course wise app members */}
              <ExternalLink className="size-4 text-muted-foreground mb-0.5" />
            </Link>
          </div>
        )
      },
    },
    {
      id: 'Instructor',
      header: 'Instructor',
      cell: ({ row }) => {
        const instructor = row.original.instructors[0]
        if (!instructor) return <div>Not Assigned</div>
        return <div>{row.original.instructors[0].displayName}</div>
      },
    },
    {
      accessorKey: 'status',
      header: 'Status',
    },
    {
      id: 'actions',
      header: 'Actions',
      cell: ({ row }) => (
        <div className="space-x-2">
          <Link
            to="/app/courses/$courseId"
            className={buttonVariants()}
            params={{ courseId: row.original.id }}
          >
            <EyeIcon /> View
          </Link>
          <Link
            to="/app/courses/$courseId/edit"
            className={buttonVariants({ variant: 'secondary' })}
            params={{ courseId: row.original.id }}
          >
            <Pencil />
            Edit
          </Link>
          <Link
            to="/app/courses/$courseId/edit"
            className={buttonVariants({ variant: 'link' })}
            params={{ courseId: row.original.id }}
          >
            <ChartBar />
            Analytics
          </Link>
        </div>
      ),
    },
  ]
