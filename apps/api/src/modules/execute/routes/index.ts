import Elysia from "elysia";

import { session } from "@/plugins/session";
import { postRun } from "./post-run";

export const executeRouter = new Elysia({ prefix: "/execute" })
  .use(session)
  // -/execute/run
  .use(postRun);
