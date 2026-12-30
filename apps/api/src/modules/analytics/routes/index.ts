import Elysia from "elysia";

import { getDashboardRoute } from "./get-dashboard";

export const analyticsRouter = new Elysia({ prefix: "/analytics" }).use(
  getDashboardRoute,
);
