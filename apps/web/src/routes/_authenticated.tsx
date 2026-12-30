import { meNavQueryOptions, meQueryOptions } from "#/queries/me.ts";

import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated")({
  beforeLoad: async ({ context, location }) => {
    const [meData, meNavData] = await Promise.all([
      context.queryClient.query(meQueryOptions()),
      context.queryClient.query(meNavQueryOptions()),
    ]);

    if (!meData) {
      throw redirect({
        to: "/auth/login",
        search: {
          redirect: location.href,
        },
      });
    }

    // Passed down to every child route's context!
    return {
      me: meData,
      meNav: meNavData,
    };
  },
  component: () => <Outlet />,
});
