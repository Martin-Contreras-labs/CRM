import type { Metadata } from 'next'

import { getPayloadClient } from '@/platform/auth'
import { ButtonLink, EmptyState, PageHeader, Panel } from '@/platform/ui'

export const metadata: Metadata = { title: 'Imágenes y archivos' }

export default async function MediaPage() {
  const payload = await getPayloadClient()
  const media = await payload.find({ collection: 'media', depth: 0, limit: 60, sort: '-createdAt' })
  return (
    <>
      <PageHeader
        title="Imágenes y archivos"
        description="Lo que usan las páginas y artículos de tus sitios."
        actions={<ButtonLink href="/admin/collections/media/create" external>Subir archivo</ButtonLink>}
      />
      <Panel>
        {media.docs.length === 0 ? (
          <EmptyState title="Aún no hay archivos aquí">
            Las imágenes de las páginas importadas siguen cargándose desde HubSpot. Se copian a la plataforma antes del
            traspaso final.
          </EmptyState>
        ) : (
          <ul className="grid grid-cols-2 gap-4 p-5 sm:grid-cols-4 lg:grid-cols-6">
            {media.docs.map((m) => (
              <li key={m.id} className="overflow-hidden rounded-md border border-line">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={m.thumbnailURL || m.url || ''} alt={m.alt || ''} className="aspect-square w-full object-cover" />
                <div className="truncate px-2 py-1.5 text-[12px] text-muted">{m.filename}</div>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </>
  )
}
