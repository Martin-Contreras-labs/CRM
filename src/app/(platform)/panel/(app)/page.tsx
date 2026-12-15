import type { Metadata } from 'next'
import Link from 'next/link'

import { requireUser } from '@/platform/auth'
import { getRecentSubmissions, getSitesOverview, submitterOf } from '@/platform/data'
import { fmtDateTime } from '@/platform/sites'
import { ButtonLink, EmptyState, Panel, SiteWindow, Table, Td } from '@/platform/ui'

export const metadata: Metadata = { title: 'Inicio' }

const greeting = () => {
  const hour = Number(
    new Intl.DateTimeFormat('es-CL', { hour: 'numeric', hourCycle: 'h23', timeZone: 'America/Santiago' }).format(new Date()),
  )
  return hour < 12 ? 'Buenos días' : hour < 20 ? 'Buenas tardes' : 'Buenas noches'
}

export default async function Home() {
  const user = await requireUser()
  const [sites, submissions] = await Promise.all([getSitesOverview(), getRecentSubmissions(6)])
  const firstName = (user.name || user.email).split(/[ @]/)[0]

  return (
    <>
      <header className="mb-8">
        <h1 className="text-[1.75rem] leading-tight font-black tracking-tight">
          {greeting()}, {firstName}
        </h1>
        <p className="mt-1 text-muted">Tus sitios y los últimos formularios recibidos.</p>
      </header>

      <section aria-labelledby="sitios" className="mb-8">
        <div className="mb-3 flex items-baseline justify-between">
          <h2 id="sitios" className="text-lg font-black">
            Sitios web
          </h2>
          <Link href="/contenido/sitios" className="text-sm font-bold text-sprout-deep hover:underline">
            Ver todos
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {sites.map((s) => (
            <SiteWindow key={s.site.id} {...s} href={`/contenido/sitios/${s.site.id}`} />
          ))}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <Panel
          title="Últimos envíos de formularios"
          aside={
            <Link href="/marketing/envios" className="text-sm font-bold text-sprout-deep hover:underline">
              Ver envíos
            </Link>
          }
        >
          <Table
            head={['Quién', 'Formulario', 'Desde', 'Cuándo']}
            empty={
              <EmptyState title="Aún no llegan envíos">
                Cuando alguien complete un formulario de tus sitios, aparecerá aquí.
              </EmptyState>
            }
          >
            {submissions.map((s) => {
              const { who, email } = submitterOf(s)
              return (
                <tr key={s.id}>
                  <Td>
                    <div className="font-bold">{who}</div>
                    {email && email !== who && <div className="text-[13px] text-muted">{email}</div>}
                  </Td>
                  <Td>{s.form?.title}</Td>
                  <Td className="text-muted">{s.page || 'Sin página'}</Td>
                  <Td className="num whitespace-nowrap text-muted">{fmtDateTime(s.createdAt)}</Td>
                </tr>
              )
            })}
          </Table>
        </Panel>

        <Panel title="CRM">
          <div className="px-5 py-4">
            <p className="text-muted">
              Contactos, Empresas y Negocios se construyen en la siguiente etapa. Cada envío de formulario
              creará o actualizará un contacto.
            </p>
            <dl className="num mt-4 divide-y divide-line border-y border-line">
              {[
                ['Contactos', '5.300'],
                ['Empresas', '1.500'],
                ['Negocios', '430'],
              ].map(([label, n]) => (
                <div key={label} className="flex items-baseline justify-between py-2.5">
                  <dt>{label}</dt>
                  <dd>
                    <span className="font-black">{n}</span>
                    <span className="ml-1 text-[13px] text-muted">en HubSpot</span>
                  </dd>
                </div>
              ))}
            </dl>
            <div className="mt-4">
              <ButtonLink href="/crm/contactos" variant="plain">
                Ver el plan de Contactos
              </ButtonLink>
            </div>
          </div>
        </Panel>
      </div>
    </>
  )
}
