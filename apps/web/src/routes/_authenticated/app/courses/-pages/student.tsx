import { useQuery } from '@tanstack/react-query'
import { courseQueries } from '#/queries/courses'

export const StudentCoursesPage = () => {
  const { data: CourseListData, status } = useQuery(courseQueries.myCourses())

  if (status === 'pending') return <div>Loading...</div>
  if (status === 'error') return <div>Error</div>

  return <h1>{JSON.stringify(CourseListData, null, 2)}</h1>
}
