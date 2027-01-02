import { courseKeys } from "./keys";
import { courses as courseQueries } from "./courses.ts";
import { lessons as lessonQueries } from "./lessons.ts";

export const courses = {
  keys: courseKeys,
  ...courseQueries,
  lessons: lessonQueries,
} as const;
