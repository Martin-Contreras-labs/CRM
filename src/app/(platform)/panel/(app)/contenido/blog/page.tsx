import type { Metadata } from 'next'

import { getPayloadClient } from '@/platform/auth'
import { getSiteNames } from '@/platform/data'
import { fmtDate } from '@/platform/sites'
import { ButtonLink, EmptyState, PageHeader, Panel, StatusPill, Table, Td } from '@/platform/ui'

export const metadata: Metadata = { title: 'Blog' }

export default async function BlogPage() {
  const payload = await getPayloadClient()
  const [posts, siteNames] = await Promise.all([
    payload.find({ collection: 'posts', draft: true, depth: 0, pagination: false, sort: '-publishedAt' }),
    getSiteNames(),
  ])
  return (
    <>
      <PageHeader
        title="Blog"
        description="Artículos publicados en los sitios."
        actions={<ButtonLink href="/admin/collections/posts/create" external>Nuevo artículo</ButtonLink>}
      />
      <Panel>
        <Table
          head={['Artículo', 'Sitio', 'Estado', 'Publicado', '']}
          empty={
            <EmptyState title="Todavía no hay artículos">
              Los 9 artículos de HubSpot se traen con el importador del blog, que necesita un token de solo lectura de
              HubSpot. También puedes escribir uno nuevo.
            </EmptyState>
          }
        >
          {posts.docs.map((p) => (
            <tr key={p.id}>
              <Td className="font-bold">{p.title}</Td>
              <Td>{typeof p.site === 'number' ? siteNames.get(p.site) : 'Sin sitio'}</Td>
              <Td>
                <StatusPill status={p._status ?? 'draft'} label={p._status === 'published' ? 'Publicado' : 'Borrador'} />
              </Td>
              <Td className="num text-muted">{fmtDate(p.publishedAt)}</Td>
              <Td className="text-right">
                <a href={`/admin/collections/posts/${p.id}`} className="text-sm font-bold text-sprout-deep hover:underline">
                  Editar
                </a>
              </Td>
            </tr>
          ))}
        </Table>
      </Panel>
    </>
  )
}
