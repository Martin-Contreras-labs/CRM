import type { Metadata } from 'next'
import Link from 'next/link'

import { getPageRows, getSiteNames } from '@/platform/data'
import { PageTable } from '@/platform/PageTable'
import { ButtonLink, PageHeader, Panel } from '@/platform/ui'

export const metadata: Metadata = { title: 'Páginas' }

type Args = { searchParams: Promise<{ sitio?: string }> }

export default async function PagesPage({ searchParams }: Args) {
  const { sitio } = await searchParams
  const siteId = sitio && /^\d+$/.test(sitio) ? Number(sitio) : undefined
  const [rows, siteNames] = await Promise.all([getPageRows(siteId), getSiteNames()])
  return (
    <>
      <PageHeader
        title="Páginas"
        description="Las páginas de cada sitio, con sus idiomas y su estado. Al crear una, eliges a qué sitio pertenece."
        actions={<ButtonLink href="/admin/collections/pages/create">Nueva página</ButtonLink>}
      />
      <div className="mb-4 flex flex-wrap gap-2 text-sm">
        <Filter href="/contenido/paginas" active={!siteId} label="Todos los sitios" />
        {[...siteNames].map(([id, name]) => (
          <Filter key={id} href={`/contenido/paginas?sitio=${id}`} active={siteId === id} label={name} />
        ))}
      </div>
      <Panel>
        <PageTable rows={rows} siteNames={siteNames} />
      </Panel>
    </>
  )
}

const Filter = ({ href, active, label }: { href: string; active: boolean; label: string }) => (
  <Link
    href={href}
    aria-current={active ? 'true' : undefined}
    className={`rounded-md border px-3 py-1 font-bold transition-colors duration-150 ${active ? 'border-ink bg-ink text-white' : 'border-line bg-paper hover:border-muted'}`}
  >
    {label}
  </Link>
)
