import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { Upcoming } from '@/platform/Upcoming'

const SECTIONS = {
  contactos: {
    title: 'Contactos',
    description: 'Las personas con las que trabajas.',
    points: [
      'Cada envío de formulario crea el contacto, o lo actualiza si el correo ya existe.',
      'Agregar y editar contactos a mano.',
      'Ver de qué sitio, página y campaña llegó cada uno.',
    ],
    source: 'Unos 5.300 contactos, con su etapa del ciclo de vida, estado y responsable.',
  },
  empresas: {
    title: 'Empresas',
    description: 'Las organizaciones de tus contactos.',
    points: ['Agregar y editar empresas a mano.', 'Asociar contactos y negocios a cada empresa.'],
    source: 'Unas 1.500 empresas.',
  },
  negocios: {
    title: 'Negocios',
    description: 'Las oportunidades de venta, en su pipeline.',
    points: [
      'Tablero por etapas para mover cada negocio.',
      'Un pipeline por producto, con sus propias etapas y probabilidades.',
      'Montos, fecha de cierre y responsable.',
    ],
    source: 'Unos 430 negocios en dos pipelines: MADA y ADAM.',
  },
  tareas: {
    title: 'Tareas',
    description: 'Lo que hay que hacer con cada contacto o negocio.',
    points: ['Tareas con fecha y responsable.', 'Ligadas a un contacto, empresa o negocio.'],
  },
} as const

type Args = { params: Promise<{ section: string }> }

const find = (s: string) => (s in SECTIONS ? SECTIONS[s as keyof typeof SECTIONS] : null)

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  return { title: find((await params).section)?.title ?? 'CRM' }
}

export default async function CrmSection({ params }: Args) {
  const section = find((await params).section)
  if (!section) notFound()
  return <Upcoming {...section} />
}
