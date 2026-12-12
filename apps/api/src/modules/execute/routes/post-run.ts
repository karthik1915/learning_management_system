import Elysia from "elysia";

import { session } from "@/plugins/session";

export const postRun = new Elysia({ name: "execute.run" }).use(session).post(
  "/run",
  async ({ body }) => {
    await new Promise((resolve) => setTimeout(resolve, 400));

    return {
      success: true,
      status: "ACCEPTED",
      runtimeMs: 12,
      stdout: "Hello from mock runner!\n",
      stderr: "",
      compileOutput: "",
      echo: {
        language:
          (body as { language?: string } | undefined)?.language ?? "typescript",
      },
    };
  },
  {
    afterResponse: (response) => {},
  },
);
