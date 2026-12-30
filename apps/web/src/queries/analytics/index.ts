import { analyticsDashboardQueries } from "./dashboard";
import { analyticsKeys } from "./keys";

export const analytics = {
  keys: analyticsKeys,
  dashboard: analyticsDashboardQueries,
} as const;
