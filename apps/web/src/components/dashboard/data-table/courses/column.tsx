import type { ColumnDef } from '@tanstack/react-table'
import type { features } from '../data-table-features'
import type { CourseListItem } from '@lms/types/courses'

import { Link } from '@tanstack/react-router'
import { Button, buttonVariants } from '#/components/ui/button.tsx'
import { AvatarStack } from '#/components/ui/avatar-stack'
import { ChartBar, EyeIcon, Pencil } from 'lucide-react'
import { openEnrolledStudentsSheet } from '../../blocks/sheets/enrolled-students-sheet'

export const coursesColumn: Array<ColumnDef<typeof features, CourseListItem>> =
  [
    {
      accessorKey: 'title',
      header: 'Title',
    },
    {
      header: 'Enrollment',
      cell: ({ row }) => {
        const course = row.original
        const hasEnrollments =
          course.enrolledCount > 0 || course.enrolledPreview.length > 0

        const openSheet = () => {
          openEnrolledStudentsSheet({
            courseId: course.id,
            courseTitle: course.title,
          })
        }

        if (!hasEnrollments) {
          return (
            <Button variant={'outline'} onClick={openSheet}>
              Enroll
            </Button>
          )
        }

        return (
          <AvatarStack
            onClick={openSheet}
            max={4}
            totalCount={course.enrolledCount}
            items={course.enrolledPreview}
          />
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
