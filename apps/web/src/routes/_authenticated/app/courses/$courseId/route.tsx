import CourseLessonsList from "./-components/lessons-list";
import { Outlet, createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/app/courses/$courseId")({
  component: RouteComponent,
});

function RouteComponent() {
  const { courseId } = Route.useParams();
  return (
    <main className="mx-auto w-full max-w-8xl px-4 py-4">
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_360px] xl:grid-cols-[minmax(0,1fr)_420px]">
        <div className="min-w-0">
          <Outlet />
        </div>
        <CourseLessonsList courseId={courseId} />
      </div>
    </main>
  );
}
