import Elysia from "elysia";
import { getMeCoursesRoute } from "./get-me-courses";

export const meRouter = new Elysia({ prefix: "/me" }).use(getMeCoursesRoute);
