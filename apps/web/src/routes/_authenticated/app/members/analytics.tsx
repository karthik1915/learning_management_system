import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/app/members/analytics")({
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <section className="@container min-h-full w-full p-4 font-sans text-foreground h-full">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl tracking-tight">Members Analytics</h1>
          <p className="text-sm text-muted-foreground">
            View how the members performing, thier activities and presence
            throught the academy
          </p>
        </div>
      </header>
    </section>
  );
}
