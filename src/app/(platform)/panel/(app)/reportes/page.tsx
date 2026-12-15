import type { Metadata } from 'next'

import { Upcoming } from '@/platform/Upcoming'

export const metadata: Metadata = { title: 'Reportes' }

export default function ReportsPage() {
  return (
    <Upcoming
      title="Reportes"
      description="Cómo rinden tus sitios y tu equipo de ventas."
      points={[
        'Envíos por sitio, página y campaña.',
        'Negocios ganados y perdidos por pipeline y por mes.',
        'Contactos nuevos por origen.',
      ]}
    />
  )
}
