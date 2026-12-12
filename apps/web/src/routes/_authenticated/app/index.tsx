import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_authenticated/app/')({
  component: RouteComponent,
})

function RouteComponent() {
  const { me } = Route.useRouteContext()

  return (
    <section className="bg-muted p-4 h-full w-full">
      <h1 className="text-3xl tracking-tight">Hi {me.user.name}</h1>

      <code>{JSON.stringify(me, null, 2)}</code>
    </section>
  )
}
