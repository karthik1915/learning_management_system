import { createFileRoute, Outlet } from "@tanstack/react-router";

import Topbar from "#/components/dashboard/topbar/index.tsx";
import Sidebar from "#/components/dashboard/sidebar/index.tsx";

export const Route = createFileRoute("/_authenticated/app")({
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <div className="flex h-dvh flex-col overflow-hidden">
      <Topbar />
      <Sidebar>
        <Outlet />
      </Sidebar>
    </div>
  );
}
