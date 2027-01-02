import { mutationOptions, queryOptions } from "@tanstack/react-query";
import type {
  CompleteLessonResponse,
  CourseLessonListResponse,
  StartLessonResponse,
} from "@lms/contracts";

import { clientFetch } from "#/lib/api.client";
import { courseKeys } from "./keys";
import { CourseLessonDetailResponse } from "@lms/types/courses";

export interface CompleteLessonMutationInput {
  timeSpentDeltaSeconds?: number;
  startNext?: boolean;
}

export const lessons = {
  list: (courseId: string) =>
    queryOptions({
      queryKey: courseKeys.lessons(courseId),
      queryFn: () =>
        clientFetch<CourseLessonListResponse>(
          `/api/v1/courses/${courseId}/lessons`,
        ),
      enabled: Boolean(courseId),
      staleTime: 30_000,
    }),

  detail: (courseId: string, lessonId: string) =>
    queryOptions({
      queryKey: courseKeys.lesson(courseId, lessonId),
      queryFn: () =>
        clientFetch<CourseLessonDetailResponse>(
          `/api/v1/courses/${courseId}/lessons/${lessonId}`,
        ),
      enabled: Boolean(courseId) && Boolean(lessonId),
      staleTime: 30_000,
    }),

  startLesson(courseId: string, lessonId: string) {
    return mutationOptions({
      mutationKey: courseKeys.startLesson(courseId, lessonId),
      mutationFn: async () => {
        const res = await clientFetch<StartLessonResponse>(
          `/api/v1/courses/${courseId}/lessons/${lessonId}/start`,
          { method: "POST" },
        );
        return res;
      },
      onSuccess: (_data, _variables, _onMutateResult, context) => {
        void context.client.invalidateQueries({
          queryKey: courseKeys.detail(courseId),
        });
        void context.client.invalidateQueries({
          queryKey: courseKeys.lessons(courseId),
        });
      },
    });
  },

  completeLesson(
    courseId: string,
    lessonId: string,
    opts?: CompleteLessonMutationInput,
  ) {
    return mutationOptions({
      mutationKey: [...courseKeys.all, "complete-lesson", courseId, lessonId],
      mutationFn: async (
        overrideOpts?: CompleteLessonMutationInput,
      ): Promise<CompleteLessonResponse> => {
        const payload = {
          startNext: overrideOpts?.startNext ?? opts?.startNext ?? true,
          ...((overrideOpts?.timeSpentDeltaSeconds ??
          opts?.timeSpentDeltaSeconds)
            ? {
                timeSpentDeltaSeconds:
                  overrideOpts?.timeSpentDeltaSeconds ??
                  opts?.timeSpentDeltaSeconds,
              }
            : {}),
        };

        const res = await clientFetch<CompleteLessonResponse>(
          `/api/v1/courses/${courseId}/lessons/${lessonId}/complete`,
          {
            method: "POST",
            body: payload,
          },
        );

        return res;
      },
      onSuccess: (_data, _variables, _onMutateResult, context) => {
        void context.client.invalidateQueries({
          queryKey: courseKeys.lessons(courseId),
        });
        void context.client.invalidateQueries({
          queryKey: courseKeys.detail(courseId),
        });
        void context.client.invalidateQueries({
          queryKey: ["me", "courses"],
        });
      },
    });
  },
};
