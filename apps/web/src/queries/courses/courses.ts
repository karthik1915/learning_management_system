import {
  AdminCourseListResponse,
  StartCourseResponse,
  StudentCourseEnrollmentItem,
  StudentEnrolledCoursesResponse,
} from "@lms/contracts";

import { QueryParams, toQueryParams } from "../lib";
import {
  mutationOptions,
  QueryClient,
  queryOptions,
} from "@tanstack/react-query";

import { clientFetch } from "#/lib/api.client";
import { courseKeys } from "./keys";

export const courses = {
  admin: {
    list: (params: QueryParams = {}) => {
      const query = toQueryParams(params);
      return queryOptions({
        queryKey: courseKeys.list(query),
        queryFn: () =>
          clientFetch<AdminCourseListResponse>("/api/v1/courses", {
            query: query,
          }),
      });
    },
  },
  student: {
    list: () => {
      return queryOptions({
        queryKey: courseKeys.myCourses(),
        queryFn: () =>
          clientFetch<StudentEnrolledCoursesResponse>("/api/v1/me/courses"),
      });
    },
    start: (courseId: string, queryClient?: QueryClient) => {
      return mutationOptions({
        mutationKey: [...courseKeys.all, courseId, "start"],
        mutationFn: async () =>
          clientFetch<StartCourseResponse>(
            `/api/v1/courses/${courseId}/start`,
            {
              method: "POST",
            },
          ),
        onSuccess: () => {
          void queryClient?.invalidateQueries({
            queryKey: courseKeys.detail(courseId),
          });
          void queryClient?.invalidateQueries({
            queryKey: courseKeys.lessons(courseId),
          });
        },
      });
    },
  },
};
