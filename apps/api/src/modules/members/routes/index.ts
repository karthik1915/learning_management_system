import Elysia from "elysia";
import { postMemberInvite } from "./post-invite";
import { listInvitesRoute } from "./get-invites";

export const membersRouter = new Elysia({ prefix: "/members" })
  .use(listInvitesRoute)
  .use(postMemberInvite);
