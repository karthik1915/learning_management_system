import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "#/components/ui/carousel";

import { useQuery } from "@tanstack/react-query";
import { courses as courseQueries } from "#/queries/courses/index";

import { CourseCard } from "./components/course-card";

export function StudentCoursesPage() {
  const { data, status } = useQuery(courseQueries.student.list());

  if (status === "pending") return <>loading</>;
  if (status === "error") return <>error</>;

  const enrollments = data.courses;

  return (
    <section
      id="members-section"
      className="@container min-h-full w-full space-y-6 p-4 font-sans text-foreground"
    >
      {/* Header */}
      <header
        id="members-header"
        className="flex flex-wrap items-center justify-between gap-4"
      >
        <div>
          <h1 className="text-3xl tracking-tight">My Courses</h1>
          <p className="text-sm text-muted-foreground">
            Jump back to your enrolled courses and continue learning
          </p>
        </div>
      </header>

      <div>
        {enrollments.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No enrolled courses yet.
          </p>
        ) : (
          <Carousel opts={{ align: "start" }} className="w-full">
            <CarouselContent className="-ml-4">
              {enrollments.map((enrollment) => (
                <CarouselItem
                  key={enrollment.enrollmentId}
                  className="pl-4 sm:basis-1/2 xl:basis-1/3"
                >
                  <CourseCard enrollment={enrollment} />
                </CarouselItem>
              ))}
            </CarouselContent>
            <div className="mt-3 flex justify-end gap-2">
              <CarouselPrevious className="static translate-y-0" />
              <CarouselNext className="static translate-y-0" />
            </div>
          </Carousel>
        )}
      </div>
    </section>
  );
}
