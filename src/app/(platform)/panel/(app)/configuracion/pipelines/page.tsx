import type { Metadata } from 'next'

import { Upcoming } from '@/platform/Upcoming'

export const metadata: Metadata = { title: 'Pipelines' }

export default function PipelinesPage() {
  return (
    <Upcoming
      title="Pipelines"
      description="Las etapas por las que pasa un negocio."
      points={['Crear, renombrar y ordenar etapas.', 'Una probabilidad de cierre por etapa.']}
      source="MADA Pipeline ventas (8 etapas) y ADAM Pipeline ventas (8 etapas), con sus mismos nombres y probabilidades."
    />
  )
}
