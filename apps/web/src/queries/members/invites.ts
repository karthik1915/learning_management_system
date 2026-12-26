import {
  mutationOptions,
  QueryClient,
  queryOptions,
} from "@tanstack/react-query";
import { toQueryParams } from "../lib";
import { memberKeys } from "./keys";

import { clientFetch } from "#/lib/api.client";
import {
  BulkInviteRequest,
  BulkInviteResponse,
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

  add: (queryClient?: QueryClient) =>
    mutationOptions({
      mutationKey: memberKeys.addInvite(),

      mutationFn: (params: BulkInviteRequest) =>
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
};
