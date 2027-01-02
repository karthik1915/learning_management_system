import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Loader2, Play } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import type { StudentCourseEnrollmentItem } from "@lms/contracts";
import { Button } from "#/components/ui/button";
import { Progress } from "#/components/ui/progress";
import { courses } from "#/queries/courses/index";

export function CourseCard({
  enrollment,
}: {
  enrollment: StudentCourseEnrollmentItem;
}) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const course = enrollment.course;
  const hasStarted = Boolean(enrollment.startedAt);

  const startOptions = courses.student.start(course.id, queryClient);

  const courseStartMutation = useMutation({
    ...startOptions,
    onSuccess: async (data, variables, onMutateResult, context) => {
      await startOptions.onSuccess?.(data, variables, onMutateResult, context);
      await navigate({
        to: "/app/courses/$courseId",
        params: { courseId: course.id },
      });
    },
  });

  return (
    <div className="group flex h-full flex-col justify-between overflow-hidden rounded-xl border border-border bg-card transition-colors">
      {/* Thumbnail */}
      <div className="relative aspect-video w-full overflow-hidden bg-muted">
        {course.thumbnailUrl ? (
          <img
            src={course.thumbnailUrl}
            alt={course.title}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-xs text-muted-foreground">
            No thumbnail
          </div>
        )}
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col justify-between gap-4 p-4">
        <div className="space-y-1.5">
          <h3 className="line-clamp-1 text-lg font-semibold tracking-tight">
            {course.title}
          </h3>
          <p className="line-clamp-2 text-muted-foreground">
            {course.description}
          </p>
        </div>

        <div className="space-y-3">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <span>{enrollment.totalLessons} lessons</span>
              <span className="font-medium text-foreground tabular-nums">
                {enrollment.progressPercent}%
              </span>
            </div>
            <Progress value={enrollment.progressPercent} className="h-1.5" />
          </div>

          {hasStarted ? (
            <Button
              variant={"default"}
              className="w-full justify-between"
              render={
                <Link
                  to="/app/courses/$courseId"
                  params={{ courseId: course.id }}
                >
                  <span className="flex items-center gap-1.5">
                    <Play className="size-3.5" />
                    Continue learning
                  </span>
                  <ArrowRight className="size-3.5" />
                </Link>
              }
            />
          ) : (
            <Button
              type="button"
              variant="outline"
              className="w-full justify-between"
              disabled={courseStartMutation.isPending}
              onClick={() => courseStartMutation.mutate()}
            >
              <span className="flex items-center gap-1.5">
                {courseStartMutation.isPending ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : (
                  <Play className="size-3.5" />
                )}
                {courseStartMutation.isPending ? "Starting..." : "Start course"}
              </span>
              <ArrowRight className="size-3.5" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
