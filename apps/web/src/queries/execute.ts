import { clientFetch, type ClientApiError } from "#/lib/api.client.ts";
import { mutationOptions } from "@tanstack/react-query";

export type RunCodePayload = {
  language: string;
  code: string;
  stdin?: string;
  problemId?: string;
};

export type RunCodeResult = {
  success?: boolean;
  stdout?: string;
  stderr?: string;
  compileOutput?: string;
  status?: string;
  runtimeMs?: number;
};

export const executeQueries = {};

export const executeMutations = {
  runCode: () =>
    mutationOptions<RunCodeResult, ClientApiError, RunCodePayload>({
      mutationKey: ["execute", "run"],
      mutationFn: (payload) =>
        clientFetch<RunCodeResult>("/api/v1/execute/run", {
          method: "POST",
          body: payload,
        }),
    }),

  submitCode: () =>
    mutationOptions<RunCodeResult, ClientApiError, RunCodePayload>({
      mutationKey: ["execute", "submit"],
      mutationFn: (payload) =>
        clientFetch<RunCodeResult>("/api/v1/execute/submit", {
          method: "POST",
          body: payload,
        }),
    }),
};
