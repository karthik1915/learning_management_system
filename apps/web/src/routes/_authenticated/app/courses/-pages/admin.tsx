import { useQuery } from '@tanstack/react-query'
import { courseQueries } from '#/queries/courses'

import AddCourse from '#/components/dashboard/dialogs/add-course'
import { CoursesTable } from '#/components/dashboard/data-table/courses'

export const AdminCoursesPage = () => {
  const { data: CourseListData, status } = useQuery(courseQueries.list())

  if (status === 'pending') return <div>Loading...</div>
  if (status === 'error') return <div>Error</div>

  return (
    <section id="courses-section" className="p-4 w-full h-full">
      <header
        id="courses-header"
        className="flex items-center justify-between pb-4"
      >
        <h1 className="font-semibold text-2xl">Academy Courses</h1>
        <AddCourse />
      </header>
      <CoursesTable data={CourseListData.data} />
    </section>
  )
}
