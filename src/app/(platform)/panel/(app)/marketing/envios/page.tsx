import type { Metadata } from 'next'

import { getRecentSubmissions, submitterOf } from '@/platform/data'
import { fmtDateTime } from '@/platform/sites'
import { ButtonLink, EmptyState, PageHeader, Panel, Table, Td } from '@/platform/ui'

export const metadata: Metadata = { title: 'Envíos recibidos' }

export default async function SubmissionsPage() {
  const subs = await getRecentSubmissions(200)
  return (
    <>
      <PageHeader
        title="Envíos recibidos"
        description="Todo lo que la gente ha enviado desde los formularios de tus sitios."
        actions={
          <ButtonLink href="/api/form-submissions/export.csv" external variant="plain">
            Descargar CSV
          </ButtonLink>
        }
      />
      <Panel>
        <Table
          head={['Quién', 'Formulario', 'Página', 'Idioma', 'Campaña', 'Cuándo']}
          empty={<EmptyState title="Aún no llegan envíos">Cuando alguien complete un formulario, aparecerá aquí.</EmptyState>}
        >
          {subs.map((s) => {
            const { who, email } = submitterOf(s)
            return (
              <tr key={s.id}>
                <Td>
                  <div className="font-bold">{who}</div>
                  {email && email !== who && <div className="text-[13px] text-muted">{email}</div>}
                </Td>
                <Td>{s.form?.title}</Td>
                <Td className="text-muted">{s.page || 'Sin página'}</Td>
                <Td className="uppercase text-muted">{s.locale}</Td>
                <Td className="text-muted">{[s.utm?.source, s.utm?.campaign].filter(Boolean).join(' / ') || 'Directo'}</Td>
                <Td className="num whitespace-nowrap text-muted">{fmtDateTime(s.createdAt)}</Td>
              </tr>
            )
          })}
        </Table>
      </Panel>
    </>
  )
}
