import { PageHeader, Panel } from './ui'

/** Screen for a section that is planned but not built yet: says what it will do and where its data comes from. */
export function Upcoming(props: { title: string; description: string; points: readonly string[]; source?: string }) {
  return (
    <>
      <PageHeader title={props.title} description={props.description} />
      <Panel>
        <div className="grid gap-8 px-6 py-8 md:grid-cols-[1fr_260px]">
          <div>
            <p className="font-bold">Se construye en la siguiente etapa</p>
            <ul className="mt-3 space-y-2 text-muted">
              {props.points.map((p) => (
                <li key={p} className="flex gap-2.5">
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-sprout" />
                  {p}
                </li>
              ))}
            </ul>
          </div>
          {props.source && (
            <div className="rounded-md bg-canvas px-4 py-3 text-[14px] text-muted">
              <p className="font-bold text-ink">Desde HubSpot</p>
              <p className="mt-1">{props.source}</p>
            </div>
          )}
        </div>
      </Panel>
    </>
  )
}
