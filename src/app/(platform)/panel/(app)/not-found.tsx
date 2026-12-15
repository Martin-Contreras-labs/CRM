import { ButtonLink, EmptyState } from '@/platform/ui'

export default function NotFound() {
  return (
    <EmptyState title="Esta pantalla no existe" action={<ButtonLink href="/">Volver al inicio</ButtonLink>}>
      Revisa la dirección o usa el menú de la izquierda.
    </EmptyState>
  )
}
