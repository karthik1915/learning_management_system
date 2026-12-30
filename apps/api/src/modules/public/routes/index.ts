import Elysia from "elysia";
import { getPublicInvitationRoute } from "./get-invitation";
import { postAcceptInvitation } from "./accept-invitation";

export const publicRouter = new Elysia({ prefix: "/public" })
  .use(getPublicInvitationRoute)
  .use(postAcceptInvitation);
