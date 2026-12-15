import type { Metadata } from 'next'

import { getSitesOverview } from '@/platform/data'
import { ButtonLink, PageHeader, SiteWindow } from '@/platform/ui'

export const metadata: Metadata = { title: 'Sitios web' }

export default async function SitesPage() {
  const sites = await getSitesOverview()
  return (
    <>
      <PageHeader
        title="Sitios web"
        description="Cada sitio tiene sus dominios, idiomas, páginas y formularios. Un sitio en preparación solo se ve desde aquí."
        actions={<ButtonLink href="/admin/collections/sites/create" external>Agregar sitio</ButtonLink>}
      />
      <div className="grid gap-5 md:grid-cols-2">
        {sites.map((s) => (
          <SiteWindow key={s.site.id} {...s} href={`/contenido/sitios/${s.site.id}`} />
        ))}
      </div>
    </>
  )
}
