import type { Metadata } from 'next'
import Link from 'next/link'

import { getPayloadClient } from '@/platform/auth'
import { STATUS_LABEL } from '@/platform/sites'
import { PageHeader, Panel, StatusPill, Table, Td } from '@/platform/ui'
import { platformHosts } from '@/sites/domains'

export const metadata: Metadata = { title: 'Dominios' }

export default async function DomainsPage() {
  const payload = await getPayloadClient()
  const sites = await payload.find({ collection: 'sites', depth: 0, pagination: false, sort: 'createdAt' })
  const rows = sites.docs.flatMap((s) => (s.domains ?? []).map((d) => ({ site: s, ...d })))
  return (
    <>
      <PageHeader
        title="Dominios"
        description="Qué dirección abre qué. La plataforma vive en su propio dominio y cada sitio en los suyos."
      />
      <Panel title="Plataforma" className="mb-6">
        <ul className="divide-y divide-line">
          {platformHosts().map((h) => (
            <li key={h} className="px-5 py-2.5 text-[14px]">
              {h}
            </li>
          ))}
        </ul>
      </Panel>
      <Panel title="Sitios">
        <Table head={['Dominio', 'Sitio', 'Estado del sitio', 'Uso']}>
          {rows.map((r) => (
            <tr key={r.id}>
              <Td className={r.primary ? 'font-bold' : ''}>{r.domain}</Td>
              <Td>
                <Link href={`/contenido/sitios/${r.site.id}`} className="hover:underline">
                  {r.site.name}
                </Link>
              </Td>
              <Td>
                <StatusPill status={r.site.status} label={STATUS_LABEL[r.site.status]} />
              </Td>
              <Td className="text-muted">
                {r.domain.endsWith('.localhost') ? 'Vista local' : r.primary ? 'Principal' : 'Alternativo'}
              </Td>
            </tr>
          ))}
        </Table>
      </Panel>
    </>
  )
}
