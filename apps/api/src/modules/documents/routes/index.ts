import Elysia from "elysia";
import { session } from "@/plugins/session";

import { Invite } from "./post-invites";

export const documentRouter = new Elysia({ prefix: "/documents" })
  .use(session)
  // -/documents/invite
  .use(Invite);
