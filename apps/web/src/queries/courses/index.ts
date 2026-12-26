import { courseKeys } from "./keys";
import { courses as courseQueries } from "./courses.ts";

export const courses = {
  keys: courseKeys,
  ...courseQueries,
} as const;
