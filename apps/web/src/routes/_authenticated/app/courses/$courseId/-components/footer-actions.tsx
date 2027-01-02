import React from "react";
import { useMutation } from "@tanstack/react-query";
import {
  Link,
  useNavigate,
  useParams,
  useRouteContext,
} from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Loader2,
  Lock,
  Trophy,
} from "lucide-react";

import type { CompleteLessonResponse } from "@lms/contracts";
import { cn } from "#/lib/utils";
import { Button } from "#/components/ui/button";
import { courses } from "#/queries/courses/index";

interface CourseFooterActionsProps {
  courseId: string;
  lessonId?: string;
  previousLessonId?: string | null;
  nextLessonId?: string | null;
  isNextLocked?: boolean;
  isCompleted?: boolean;
  isLessonsLoading?: boolean;
  startNext?: boolean;
  className?: string;
  onCompleted?: (result: CompleteLessonResponse) => void;
}

export const CourseFooterActions: React.FC<CourseFooterActionsProps> = ({
  courseId,
  lessonId: lessonIdProp,
  previousLessonId = null,
  nextLessonId = null,
  isNextLocked = false,
  isCompleted = false,
  isLessonsLoading = false,
  startNext = true,
  className,
  onCompleted,
}) => {
  const { me } = useRouteContext({ from: "/_authenticated/app" });
  const isAdmin = me.roles.some((role: any) => role.code === "ADMIN");

  const navigate = useNavigate();
  const params = useParams({ strict: false });

  const lessonId = lessonIdProp ?? params.lessonId;
  const hasLessonId = Boolean(lessonId);

  const completeOptions = hasLessonId
    ? courses.lessons.completeLesson(courseId, lessonId!, { startNext })
    : undefined;

  const completeLessonMutation = useMutation({
    ...completeOptions,
    onSuccess: async (data, variables, onMutateResult, context) => {
      await completeOptions?.onSuccess?.(
        data,
        variables,
        onMutateResult,
        context,
      );
      onCompleted?.(data);

      const targetNextId = data.nextLessonId ?? nextLessonId;
      if (targetNextId) {
        await navigate({
          to: "/app/courses/$courseId/$lessonId",
          params: { courseId, lessonId: targetNextId },
        });
      }
    },
  });

  const handleComplete = () => {
    if (!hasLessonId || completeLessonMutation.isPending) return;
    completeLessonMutation.mutate({ startNext });
  };

  const targetNextId =
    completeLessonMutation.data?.nextLessonId ?? nextLessonId;
  const courseCompleted = completeLessonMutation.data?.courseCompleted ?? false;
  const nextDisabled =
    !targetNextId ||
    (isNextLocked && !completeLessonMutation.data?.nextLessonId);

  return (
    <footer
      className={cn(
        "flex flex-col gap-3 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between",
        className,
      )}
    >
      {/* Previous */}
      <div>
        {previousLessonId ? (
          <Button
            variant="outline"
            render={
              <Link
                to="/app/courses/$courseId/$lessonId"
                params={{ courseId, lessonId: previousLessonId }}
              >
                <ArrowLeft className="size-4" />
                Previous lesson
              </Link>
            }
          />
        ) : (
          <Button
            variant="outline"
            disabled={!isLessonsLoading}
            aria-disabled={true}
          >
            <ArrowLeft className="size-4" />
            Previous lesson
          </Button>
        )}
      </div>

      {/* Complete / Next */}
      <div className="flex flex-wrap items-center gap-2.5">
        {completeLessonMutation.isError && (
          <span className="text-xs text-destructive" role="alert">
            {completeLessonMutation.error.message}
          </span>
        )}

        <Button
          type="button"
          variant={isCompleted ? "secondary" : "default"}
          disabled={!hasLessonId || completeLessonMutation.isPending || isAdmin}
          onClick={handleComplete}
        >
          {completeLessonMutation.isPending ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              Completing...
            </>
          ) : courseCompleted ? (
            <>
              <Trophy className="size-4" />
              Course completed
            </>
          ) : isCompleted ? (
            <>
              <CheckCircle2 className="size-4" />
              Completed &amp; next
            </>
          ) : (
            <>
              <CheckCircle2 className="size-4" />
              Complete &amp; next
            </>
          )}
        </Button>

        {targetNextId && (
          <Button
            variant="outline"
            disabled={nextDisabled}
            render={
              nextDisabled ? (
                <span>
                  <Lock className="size-4" />
                  Next lesson
                </span>
              ) : (
                <Link
                  to="/app/courses/$courseId/$lessonId"
                  params={{ courseId, lessonId: targetNextId }}
                >
                  Next lesson
                  <ArrowRight className="size-4" />
                </Link>
              )
            }
          />
        )}
      </div>
    </footer>
  );
};

export default CourseFooterActions;
