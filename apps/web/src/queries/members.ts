// apps/web/src/queries/members.ts
import type { Member } from "@lms/types/users";
import {
  keepPreviousData,
  mutationOptions,
  queryOptions,
  type QueryClient,
} from "@tanstack/react-query";
import { toast } from "#/components/ui/toast.tsx";
import { clientFetch } from "#/lib/api.client";
import { courseKeys } from "#/queries/courses.ts";

export interface MembersQueryParams {
  q?: string;
  status?: string;
  role?: string;
  page?: number;
  limit?: number;
}

export interface MembersListResponse {
  data: Member[];
  total: number;
  page: number;
  limit: number;
}

export interface EnrollCourseStudentInput {
  courseId: string;
  membershipId: string;
}

function normalizeMembersParams(params: MembersQueryParams = {}) {
  return {
    q: params.q?.trim() || undefined,
    status: params.status || undefined,
    role: params.role || undefined,
    page: params.page ?? 1,
    limit: params.limit ?? 20,
  };
}

export const memberKeys = {
  all: ["members"] as const,
  lists: () => [...memberKeys.all, "list"] as const,
  list: (params: MembersQueryParams = {}) =>
    [...memberKeys.lists(), normalizeMembersParams(params)] as const,
  details: () => [...memberKeys.all, "detail"] as const,
  detail: (memberId: string) => [...memberKeys.details(), memberId] as const,
};

export const memberQueries = {
  list: (params: MembersQueryParams = {}) => {
    const normalized = normalizeMembersParams(params);

    return queryOptions({
      queryKey: memberKeys.list(normalized),
      queryFn: () =>
        clientFetch<MembersListResponse>("/api/v1/members", {
          query: normalized,
        }),
      placeholderData: keepPreviousData,
      staleTime: 30_000,
    });
  },

  detail: (memberId: string) =>
    queryOptions({
      queryKey: memberKeys.detail(memberId),
      queryFn: () => clientFetch<Member>(`/api/v1/members/${memberId}`),
      enabled: Boolean(memberId),
      staleTime: 30_000,
    }),
};

export const memberMutations = {
  enrollInCourse: (queryClient?: QueryClient) =>
    mutationOptions({
      mutationKey: [...memberKeys.all, "enroll-in-course"] as const,
      mutationFn: async ({
        courseId,
        membershipId,
      }: EnrollCourseStudentInput) =>
        clientFetch(`/api/v1/courses/${courseId}/enroll/${membershipId}`, {
          method: "POST",
        }),
      onSuccess: async (_data, variables) => {
        toast.add({
          title: "Student enrolled",
          description: "Enrollment added to the course.",
          type: "success",
          positionerProps: {
            side: "left",
          },
        });

        if (!queryClient) return;

        await Promise.all([
          queryClient.invalidateQueries({
            queryKey: [...courseKeys.enrollmentLists(), variables.courseId],
          }),
          queryClient.invalidateQueries({
            queryKey: courseKeys.detail(variables.courseId),
          }),
          queryClient.invalidateQueries({
            queryKey: courseKeys.lists(),
          }),
          queryClient.invalidateQueries({
            queryKey: memberKeys.detail(variables.membershipId),
          }),
        ]);
      },
      onError: (error) => {
        toast.add({
          title: "Enrollment failed",
          description:
            error instanceof Error
              ? error.message
              : "Could not enroll student.",
          type: "error",
          positionerProps: {
            side: "left",
          },
        });
      },
    }),
};
