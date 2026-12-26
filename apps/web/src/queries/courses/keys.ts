export type QueryParams = Record<string, string>;

export function toQueryParams(
  params: QueryParams = {},
): Record<string, string> {
  const normalized: Record<string, string> = {};

  for (const [key, raw] of Object.entries(params)) {
    const trimmed = raw.trim();
    if (trimmed !== "") {
      normalized[key] = trimmed;
    }
  }

  return normalized;
}

export const courseKeys = {
  all: ["courses"] as const,

  lists: () => [...courseKeys.all, "list"] as const,
  list: (params: QueryParams = {}) =>
    [...courseKeys.lists(), "all", toQueryParams(params)] as const,
  myLists: () => [...courseKeys.all, "enrollments"] as const,

  myCourses: (params: QueryParams = {}) =>
    [...courseKeys.myLists(), toQueryParams(params)] as const,

  details: () => [...courseKeys.all, "detail"] as const,
  detail: (id: string) => [...courseKeys.details(), id] as const,

  lessonLists: () => [...courseKeys.all, "lessons"] as const,
  lessons: (courseId: string) =>
    [...courseKeys.lessonLists(), courseId] as const,
  lessonSingle: () => [...courseKeys.all, "lesson"] as const,
  lesson: (courseId: string, lessonId: string) =>
    [...courseKeys.lessonSingle(), courseId, lessonId] as const,

  enrollmentLists: () => [...courseKeys.all, "course-enrollments"] as const,
  enrollments: (courseId: string, params: QueryParams = {}) =>
    [...courseKeys.enrollmentLists(), courseId, toQueryParams(params)] as const,
};
