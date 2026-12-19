import { Elysia, status, t } from "elysia";

import { doc } from "@/lib/openapi";
import { can } from "@/lib/permissions";
import { session } from "@/plugins/session";
import { coursesService } from "../services";

export const createCourseRoute = new Elysia({ name: "courses.create-draft" })
  .use(session)
  .post(
    "/create-draft",
    async ({ scope, tenantId, member, permissions, body }) => {
      const created = await scope((tx) =>
        coursesService(tx).course.createDraftCourse(
          { tenantId, membershipId: member.id, permissions },
          { title: body.title, slug: body.slug },
        ),
      );

      return status(201, { id: created.id });
    },
    {
      beforeHandle: can("courses.manage"),
      detail: doc("Courses", "Create a draft course", {
        description:
          "Creates a new course in DRAFT status with the given title and slug, assigning the caller as the primary instructor.",
        permission: "courses.manage",
      }),
      body: t.Object({
        title: t.String({ minLength: 1, maxLength: 200 }),
        slug: t.String({
          minLength: 1,
          maxLength: 200,
          pattern: "^[a-z0-9]+(?:-[a-z0-9]+)*$",
        }),
      }),
    },
  );
