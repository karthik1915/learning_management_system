import { QueryParams, toQueryParams } from "../lib";

export const memberKeys = {
  all: ["members"] as const,

  lists: () => [...memberKeys.all, "list"] as const,
  list: (params: QueryParams = { page: 1, limit: 10 }) =>
    [...memberKeys.lists(), toQueryParams(params)] as const,

  details: () => [...memberKeys.all, "detail"] as const,
  detail: (memberId: string) => [...memberKeys.details(), memberId] as const,

  invites: () => [...memberKeys.all, "invites"] as const,
  inviteList: (params: QueryParams = {}) =>
    [...memberKeys.invites(), toQueryParams(params)] as const,
  inviteMutations: () => [...memberKeys.invites(), "mutations"] as const,
  addInvite: () => [...memberKeys.inviteMutations(), "add"] as const,
  acceptInvite: () => [...memberKeys.inviteMutations(), "accept"] as const,
};
