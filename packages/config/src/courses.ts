/**
 * Sortable keys for courses datatable.
 *
 * These are the available fields that can be used to sort the course list in the **datatable**.
 * This also used to validate the sort key provided in the request **query parameters**.
 */
export const COURSE_SORT_KEYS = [
  "title",
  "status",
  "createdAt",
  "updatedAt",
  "publishedAt",
] as const;

export const SORT_ORDERS = ["asc", "desc"] as const;
