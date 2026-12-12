import { session } from "@/plugins/session";
import Elysia from "elysia";

export const inviteMember = new Elysia({ name: "members.invite" })
  .use(session)
  .post("/invite", () => {}, {});
