import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "#/components/ui/carousel";
import { courseQueries } from "#/queries/courses";
import type { CourseListItem } from "#/types/course"; // adjust path to your file
import { useQuery } from "@tanstack/react-query";
import { CourseCard } from "./components/course-card";

type RawEnrollment = {
  enrollmentId: string;
  enrollmentStatus: string;
  enrolledAt: string;
  dueDate: string | null;
  startedAt: string | null;
  lastAccessedAt: string | null;
  completedAt: string | null;
  progressPercent: number | null;
  completedLessons: number | null;
  totalLessons: number | null;
  course: {
    id?: string;
    title: string;
    slug: string;
    description: string | null;
    status: string;
    thumbnail_url: string | null;
    updated_at: string;
    created_at?: string;
    published_at?: string | null;
    level?: string | null;
    delivery_mode?: string | null;
    is_sequential_unlock?: boolean;
    estimated_minutes?: number | null;
    metadata?: CourseListItem["metadata"];
  };
};

type MyCoursesResponse =
  | RawEnrollment[]
  | { data?: RawEnrollment[]; json?: RawEnrollment[] }
  | null
  | undefined;

function extractEnrollments(payload: MyCoursesResponse): RawEnrollment[] {
  if (Array.isArray(payload)) return payload;
  if (payload && Array.isArray(payload.data)) return payload.data;
  if (payload && Array.isArray(payload.json)) return payload.json;
  return [];
}

function toCourseListItem(row: RawEnrollment): CourseListItem {
  const { course } = row;
  const now = row.enrolledAt;

  return {
    id: course.id ?? course.slug ?? row.enrollmentId,
    slug: course.slug,
    title: course.title,
    summary: course.description,
    thumbnailUrl: course.thumbnail_url,
    level: course.level ?? null,
    status: course.status,
    deliveryMode: course.delivery_mode ?? null,
    isSequentialUnlock: course.is_sequential_unlock ?? false,
    estimatedMinutes: course.estimated_minutes ?? null,
    progressPercentage: row.progressPercent,
    metadata: course.metadata ?? null,
    publishedAt: course.published_at ?? null,
    createdAt: course.created_at ?? now,
    updatedAt: course.updated_at ?? now,
    lessonCount: row.totalLessons ?? 0,
    enrolledCount: 0,
    enrolledPreview: [],
    instructors: [],
  };
}

export function StudentCoursesPage() {
  const { data, status } = useQuery(courseQueries.myCourses());

  if (status === "pending") return <>loading</>;
  if (status === "error") return <>error</>;

  const courses = extractEnrollments(data as MyCoursesResponse).map(
    toCourseListItem,
  );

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
        {courses.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No enrolled courses yet.
          </p>
        ) : (
          <Carousel opts={{ align: "start" }} className="w-full">
            <CarouselContent className="-ml-4">
              {courses.map((course) => (
                <CarouselItem
                  key={course.id}
                  className="pl-4 sm:basis-1/2 xl:basis-1/3"
                >
                  <CourseCard course={course} />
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
