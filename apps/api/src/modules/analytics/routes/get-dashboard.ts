import { Elysia } from "elysia";
import type { DashboardResponse } from "@lms/contracts";

import { can } from "@/lib/permissions";
import { session } from "@/plugins/session";
import { dashboardService } from "../services/dashboard";

export const getDashboardRoute = new Elysia({
  name: "dashboard.get",
})
  .use(session)
  .get(
    "/dashboard",
    async ({ scope, tenantId, member, roles }): Promise<DashboardResponse> => {
      return scope((tx) =>
        dashboardService(tx).overview({
          tenantId,
          membershipId: member.id,
          roles,
        }),
      );
    },
    { beforeHandle: can("courses.read") },
  );
