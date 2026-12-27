import {
  mutationOptions,
  QueryClient,
  queryOptions,
} from "@tanstack/react-query";
import { toQueryParams } from "../lib";
import { memberKeys } from "./keys";

import { clientFetch } from "#/lib/api.client";
import {
  BulkInviteRequestBody,
  BulkInviteResponse,
  GetInvitationResponse,
  InvitesListResponse,
  InvitesQueryParams,
} from "@lms/contracts";
import { toast } from "#/components/ui/toast";

export const invites = {
  list: (params: InvitesQueryParams) => {
    const query = toQueryParams(params);
    return queryOptions({
      queryKey: memberKeys.list(query),
      queryFn: () =>
        clientFetch<InvitesListResponse>("/api/v1/members/invites", {
          query: query,
        }),
    });
  },

  get: (token: string) => {
    return queryOptions({
      queryKey: ["invite", token],
      queryFn: () =>
        clientFetch<GetInvitationResponse>("/api/v1/public/get-invitation", {
          query: {
            token,
          },
        }),
    });
  },

  add: (queryClient?: QueryClient) =>
    mutationOptions({
      mutationKey: memberKeys.addInvite(),

      mutationFn: (params: BulkInviteRequestBody) =>
        clientFetch<BulkInviteResponse>("/api/v1/members/invite", {
          method: "POST",
          body: params,
        }),

      onSuccess: (data) => {
        queryClient?.refetchQueries({
          queryKey: memberKeys.invites(),
        });

        toast.add({
          title: `${data.createdCount} invitations created`,
          description: "Member invitations have been processed successfully.",
          type: "success",
        });

        if (data.skippedCount > 0) {
          toast.add({
            title: `${data.skippedCount} invitations skipped`,
            description: "Member invitations have been processed successfully.",
            type: "success",
          });
        }
      },

      onError: (error) => {
        toast.add({
          title: "Invitation failed",
          description:
            error instanceof Error
              ? error.message
              : "Unable to send invitations. Please try again.",
          type: "error",
        });
      },
    }),

  accept: (queryClient?: QueryClient) =>
    mutationOptions({
      mutationKey: memberKeys.acceptInvite(),

      mutationFn: (params: { token: string; password: string }) =>
        clientFetch<{ ok: true }>("/api/v1/public/accept-invitation", {
          method: "POST",
          body: params,
          credentials: "include",
        }),

      onSuccess: () => {
        // Clear any stale unauthenticated session cache before redirecting
        queryClient?.invalidateQueries({
          queryKey: ["session"], // replace with your actual session query key
        });

        toast.add({
          title: "Invitation accepted",
          description: "Your account is ready. Redirecting to the workspace...",
          type: "success",
        });
      },

      onError: (error) => {
        toast.add({
          title: "Could not accept invitation",
          description:
            error instanceof Error
              ? error.message
              : "Unable to accept invitation. Please try again.",
          type: "error",
        });
      },
    }),
};
