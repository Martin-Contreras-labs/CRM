import type { Metadata } from 'next'

import { getPayloadClient } from '@/platform/auth'
import { fmtDate } from '@/platform/sites'
import { ButtonLink, PageHeader, Panel, Table, Td } from '@/platform/ui'

export const metadata: Metadata = { title: 'Usuarios' }

export default async function UsersPage() {
  const payload = await getPayloadClient()
  const users = await payload.find({ collection: 'users', depth: 0, pagination: false, sort: 'email' })
  return (
    <>
      <PageHeader
        title="Usuarios"
        description="Quién puede entrar a la plataforma. Los administradores además gestionan usuarios y sitios."
        actions={<ButtonLink href="/admin/collections/users/create" external>Invitar usuario</ButtonLink>}
      />
      <Panel>
        <Table head={['Nombre', 'Correo', 'Rol', 'Desde', '']}>
          {users.docs.map((u) => (
            <tr key={u.id}>
              <Td className="font-bold">{u.name || 'Sin nombre'}</Td>
              <Td>{u.email}</Td>
              <Td>{u.role === 'admin' ? 'Administrador' : 'Editor'}</Td>
              <Td className="num text-muted">{fmtDate(u.createdAt)}</Td>
              <Td className="text-right">
                <a href={`/admin/collections/users/${u.id}`} className="text-sm font-bold text-sprout-deep hover:underline">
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
