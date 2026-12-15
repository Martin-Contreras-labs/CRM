import type { Metadata } from 'next'

import { getFormRows, getSiteNames } from '@/platform/data'
import { fmtDateTime } from '@/platform/sites'
import { ButtonLink, EmptyState, PageHeader, Panel, Table, Td } from '@/platform/ui'

export const metadata: Metadata = { title: 'Formularios' }

export default async function FormsPage() {
  const [forms, siteNames] = await Promise.all([getFormRows(), getSiteNames()])
  return (
    <>
      <PageHeader
        title="Formularios"
        description="Los formularios que puedes poner en las páginas. Cada envío guarda desde qué página, idioma y campaña llegó."
        actions={<ButtonLink href="/admin/collections/forms/create" external>Nuevo formulario</ButtonLink>}
      />
      <Panel>
        <Table
          head={['Formulario', 'Sitio', 'Campos', 'Envíos', 'Último envío', '']}
          empty={<EmptyState title="Sin formularios">Crea un formulario para recibir contactos desde tus sitios.</EmptyState>}
        >
          {forms.map((f) => (
            <tr key={f.id}>
              <Td className="font-bold">{f.title}</Td>
              <Td>{f.site ? siteNames.get(f.site) : 'Sin sitio'}</Td>
              <Td className="num">{f.fields}</Td>
              <Td className="num">{f.submissions}</Td>
              <Td className="num whitespace-nowrap text-muted">{fmtDateTime(f.lastSubmission) || 'Nunca'}</Td>
              <Td className="text-right">
                <a href={`/admin/collections/forms/${f.id}`} className="text-sm font-bold text-sprout-deep hover:underline">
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
