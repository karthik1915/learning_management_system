import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";

import { CoursesTable } from "#/components/dashboard/data-table/courses/index.tsx";
import { courseQueries } from "#/queries/courses.ts";
import AddCourse from "#/components/dashboard/dialogs/add-course.tsx";

import { AdminCoursesPage } from "./-pages/admin";
import { StudentCoursesPage } from "./-pages/student";
import { InstructorCoursesPage } from "./-pages/instructor";

export const Route = createFileRoute("/_authenticated/app/courses/")({
  component: RouteComponent,

  beforeLoad: ({ context }) => {
    return {
      // checks if the viewer is student or not
      isStudent: context.me.roles.some((role) => role.code === "STUDENT"),
      isInstructor: context.me.roles.some((role) => role.code === "INSTRUCTOR"),
    };
  },
});

function RouteComponent() {
  const { isStudent, isInstructor } = Route.useRouteContext();

  if (isStudent) {
    return <StudentCoursesPage />;
  } else if (isInstructor) {
    return <InstructorCoursesPage />;
  } else {
    return <AdminCoursesPage />;
  }

  const { data: CourseListData, status } = useQuery(courseQueries.list());

  if (status === "pending") return <div>Loading...</div>;
  if (status === "error") return <div>Error</div>;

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
  );
}
