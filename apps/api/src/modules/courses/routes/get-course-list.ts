import { Elysia, t } from "elysia";
import { doc } from "@/lib/openapi";
import { can } from "@/lib/permissions";
import { session } from "@/plugins/session";

import { coursesService } from "../services";

/**
 *  GET - /courses
 *  Admin-only
 *  Used to get the list of courses for datatable.
 */
export const listCoursesRoute = new Elysia({ name: "courses.list" })
  .use(session)
  .get(
    "",
    ({ scope, set, tenantId, roles, query }) => {
      const isAdmin = roles.some((role:any) => role.code === "ADMIN");
      if (!isAdmin) {
        set.status = 403;
        return { message: "Forbidden" };
      }

      return scope((tx) => coursesService(tx).course.listAllCourses(tenantId, query));
    },
    {
      beforeHandle: can("courses.manage"),
      detail: doc("Courses", "List courses (datatable)", {
        description:
          "Page-based list with search, status filter and sorting. Admins see every course; instructors see only the courses they teach. Each row has lesson count, enrolled count and instructors.",
        permission: "courses.manage",
      }),
      query: t.Object({
        q: t.Optional(t.String({ maxLength: 100 })),
        status: t.Optional(
          t.Union([
            t.Literal("DRAFT"),
            t.Literal("PUBLISHED"),
            t.Literal("ARCHIVED"),
          ]),
        ),
        sortBy: t.Optional(
          t.Union([
            t.Literal("title"),
            t.Literal("status"),
            t.Literal("createdAt"),
            t.Literal("updatedAt"),
            t.Literal("publishedAt"),
          ]),
        ),
        order: t.Optional(t.Union([t.Literal("asc"), t.Literal("desc")])),
        page: t.Optional(t.Numeric({ minimum: 1 })),
        limit: t.Optional(t.Numeric({ minimum: 1, maximum: 100 })),
      }),
    },
  );
