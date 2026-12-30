import { mutationOptions } from "@tanstack/react-query";
import { clientFetch, type ClientApiError } from "#/lib/api.client.ts";

export type AllowedInviteRole = "MEMBER" | "INSTRUCTOR" | "ADMIN";

export interface ParsedInviteRow {
  rowNumber: number;
  email: string;
  name: string;
  role: AllowedInviteRole | string;
  valid: boolean;
  errors: string[];
}

export interface InviteUploadResponse {
  success: boolean;
  fileName: string;
  counts: {
    total: number;
    valid: number;
    invalid: number;
  };
  rows: ParsedInviteRow[];
}

export interface UploadInviteSheetPayload {
  file: File;
}

export const documentQueries = {};

export const documentMutations = {
  parseInviteSheet: () =>
    mutationOptions<
      InviteUploadResponse,
      ClientApiError,
      UploadInviteSheetPayload
    >({
      mutationKey: ["documents", "invite", "parse"],
      mutationFn: async ({ file }) => {
        const formData = new FormData();
        formData.append("file", file);

        return clientFetch<InviteUploadResponse>("/api/v1/documents/invite", {
          method: "POST",
          body: formData,
        });
      },
    }),
};
