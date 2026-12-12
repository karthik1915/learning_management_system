import Elysia from "elysia";
import { inviteMember } from "./post-invite";

export const membersRouter = new Elysia({ prefix: "/members" }).use(
  inviteMember,
);
