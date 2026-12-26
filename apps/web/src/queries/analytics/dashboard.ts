import type {
  AdminDashboardDto,
  DashboardResponse,
  StudentDashboardDto,
} from "@lms/contracts";

import { queryOptions } from "@tanstack/react-query";

import { clientFetch } from "#/lib/api.client";
import { analyticsKeys } from "./keys";

export const analyticsDashboardQueries = {
  adminOverview: () =>
    queryOptions({
      queryKey: [...analyticsKeys.dashboard(), "admin"] as const,
      queryFn: async (): Promise<AdminDashboardDto> => {
        const res = await clientFetch<DashboardResponse>(
          "/api/v1/analytics/dashboard",
        );
        if (res.role !== "ADMIN") {
          throw new Error(`Expected ADMIN dashboard, received ${res.role}`);
        }
        return res;
      },
      staleTime: 30_000,
    }),

  studentOverview: () =>
    queryOptions({
      queryKey: [...analyticsKeys.dashboard(), "student"] as const,
      queryFn: async (): Promise<StudentDashboardDto> => {
        const res = await clientFetch<DashboardResponse>(
          "/api/v1/analytics/dashboard",
        );
        if (res.role !== "STUDENT") {
          throw new Error(`Expected STUDENT dashboard, received ${res.role}`);
        }
        return res;
      },
      staleTime: 30_000,
    }),
};
