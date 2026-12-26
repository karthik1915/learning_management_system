import { AdminCourseListResponse } from "@lms/contracts";

import { QueryParams, toQueryParams } from "../lib";
import { queryOptions } from "@tanstack/react-query";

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
    courses: {},
  },
};
