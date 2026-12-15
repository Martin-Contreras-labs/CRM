import type { PageRow } from './data'
import { pathFor } from '@/utilities/locale'
import { fmtDate } from './sites'
import { EmptyState, StatusPill, Table, Td } from './ui'

const LANG_SHORT: Record<string, string> = { es: 'ES', en: 'EN', pt: 'PT' }

/** Pages of one or many sites. Editing opens the page editor (the engine's editor for now). */
export function PageTable({ rows, siteNames }: { rows: PageRow[]; siteNames?: Map<number, string> }) {
  return (
    <Table
      head={['Página', ...(siteNames ? ['Sitio'] : []), 'Idiomas', 'Estado', 'Modificada', '']}
      empty={<EmptyState title="Este sitio aún no tiene páginas">Crea la primera página para empezar a armar el sitio.</EmptyState>}
    >
      {rows.map((p) => (
        <tr key={p.id} className="hover:bg-canvas/60">
          <Td>
            <div className="font-bold">{p.title}</div>
            <div className="text-[13px] text-muted">{pathFor(p.slug)}</div>
          </Td>
          {siteNames && <Td>{p.site ? siteNames.get(p.site) : 'Sin sitio'}</Td>}
          <Td>
            <span className="flex gap-1">
              {p.locales.map((l) => (
                <span key={l} className="rounded border border-line px-1.5 text-[12px] font-bold text-muted">
                  {LANG_SHORT[l] ?? l}
                </span>
              ))}
            </span>
          </Td>
          <Td>
            <StatusPill status={p.status} label={p.status === 'published' ? 'Publicada' : 'Borrador'} />
          </Td>
          <Td className="num whitespace-nowrap text-muted">{fmtDate(p.updatedAt)}</Td>
          <Td className="text-right">
            <a href={`/admin/collections/pages/${p.id}`} className="text-sm font-bold text-sprout-deep hover:underline">
              Editar
            </a>
          </Td>
        </tr>
      ))}
    </Table>
  )
}
