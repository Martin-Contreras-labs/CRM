import type { Metadata } from 'next'
import { headers } from 'next/headers'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { getPayloadClient } from '@/platform/auth'
import { getFormRows, getPageRows } from '@/platform/data'
import { PageTable } from '@/platform/PageTable'
import { fmtDateTime, languageNames, previewUrl, STATUS_LABEL } from '@/platform/sites'
import { ButtonLink, EmptyState, Panel, StatusPill, Table, Td } from '@/platform/ui'

type Args = { params: Promise<{ id: string }> }

const getSite = async (id: string) => {
  if (!/^\d+$/.test(id)) return null
  const payload = await getPayloadClient()
  return payload.findByID({ collection: 'sites', id: Number(id), depth: 0, disableErrors: true })
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const site = await getSite((await params).id)
  return { title: site?.name ?? 'Sitio' }
}

export default async function SitePage({ params }: Args) {
  const site = await getSite((await params).id)
  if (!site) notFound()
  const [pages, forms] = await Promise.all([getPageRows(site.id), getFormRows(site.id)])
  const open = previewUrl(site, (await headers()).get('host') || '')

  return (
    <>
      <nav className="mb-2 text-sm text-muted">
        <Link href="/contenido/sitios" className="hover:text-ink">
          Sitios web
        </Link>
        <span className="mx-1.5">/</span>
        {site.name}
      </nav>
      <header className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-[1.75rem] leading-tight font-black tracking-tight">{site.name}</h1>
            <StatusPill status={site.status} label={STATUS_LABEL[site.status]} />
          </div>
          <p className="mt-1 text-muted">{site.description}</p>
        </div>
        <div className="flex gap-2">
          {open && (
            <ButtonLink href={open} external variant="plain">
              Ver sitio
            </ButtonLink>
          )}
          <ButtonLink href={`/admin/collections/pages/create`} external>
            Nueva página
          </ButtonLink>
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
        <div className="space-y-6">
          <Panel title={`Páginas (${pages.length})`}>
            <PageTable rows={pages} />
          </Panel>
          <Panel title={`Formularios (${forms.length})`}>
            <Table
              head={['Formulario', 'Campos', 'Envíos', 'Último envío']}
              empty={<EmptyState title="Sin formularios">Los formularios de este sitio aparecerán aquí.</EmptyState>}
            >
              {forms.map((f) => (
                <tr key={f.id}>
                  <Td className="font-bold">{f.title}</Td>
                  <Td className="num">{f.fields}</Td>
                  <Td className="num">{f.submissions}</Td>
                  <Td className="num text-muted">{fmtDateTime(f.lastSubmission) || 'Nunca'}</Td>
                </tr>
              ))}
            </Table>
          </Panel>
        </div>

        <aside className="space-y-6">
          <Panel title="Dominios">
            <ul className="divide-y divide-line">
              {site.domains?.map((d) => (
                <li key={d.id} className="flex items-center justify-between px-5 py-2.5 text-[14px]">
                  <span className={d.primary ? 'font-bold' : ''}>{d.domain}</span>
                  {d.primary && <span className="text-[12px] text-muted">Principal</span>}
                  {d.domain.endsWith('.localhost') && <span className="text-[12px] text-muted">Vista local</span>}
                </li>
              ))}
            </ul>
            {site.status !== 'live' && (
              <p className="border-t border-line px-5 py-3 text-[13px] text-muted">
                El dominio principal todavía apunta a HubSpot. Se cambia al final, cuando el sitio esté aprobado.
              </p>
            )}
          </Panel>
          <Panel title="Ajustes">
            <dl className="space-y-3 px-5 py-4 text-[14px]">
              <div>
                <dt className="text-muted">Idiomas</dt>
                <dd>{languageNames(site.languages)}</dd>
              </div>
              <div>
                <dt className="text-muted">Color principal</dt>
                <dd className="flex items-center gap-2">
                  <span className="size-4 rounded border border-line" style={{ background: site.brandColor || '#2cad69' }} />
                  {site.brandColor}
                </dd>
              </div>
            </dl>
            <div className="border-t border-line px-5 py-3">
              <a href={`/admin/collections/sites/${site.id}`} className="text-sm font-bold text-sprout-deep hover:underline">
                Editar ajustes del sitio
              </a>
            </div>
          </Panel>
        </aside>
      </div>
    </>
  )
}
