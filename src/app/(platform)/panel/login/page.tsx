import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

import { getPayloadClient, getPlatformUser } from '@/platform/auth'
import { primaryDomain, STATUS_LABEL } from '@/platform/sites'
import { Wordmark } from '@/platform/Wordmark'
import { LoginForm } from './LoginForm'

export const metadata: Metadata = { title: 'Iniciar sesión' }

export default async function LoginPage() {
  if (await getPlatformUser()) redirect('/')
  const payload = await getPayloadClient()
  const sites = await payload.find({ collection: 'sites', depth: 0, pagination: false, sort: 'createdAt' })

  return (
    <div className="grid min-h-screen lg:grid-cols-[1fr_minmax(420px,40%)]">
      <header className="hidden flex-col justify-between bg-slate p-14 text-white lg:flex">
        <Wordmark />
        <div>
          <p className="max-w-md text-lg text-mist">Los sitios que administras desde aquí:</p>
          {/* the hosted domains are the platform's real content, so they are the dominant element */}
          <ul className="mt-6 space-y-3">
            {sites.docs.map((s) => (
              <li key={s.id} className="flex flex-wrap items-baseline gap-x-4">
                <span className="text-[2.25rem] leading-tight font-black tracking-tight">{primaryDomain(s)}</span>
                <span className="text-sm text-mist">{STATUS_LABEL[s.status]}</span>
              </li>
            ))}
          </ul>
        </div>
        <p className="max-w-md text-sm text-mist">
          Hoy administras páginas, formularios y envíos. Contactos, empresas y negocios llegan en la siguiente etapa.
        </p>
      </header>
      <main className="flex items-center justify-center bg-paper px-6 py-16">
        <div className="w-full max-w-sm">
          <div className="mb-10 lg:hidden">
            <Wordmark dark />
          </div>
          <h1 className="text-2xl font-black">Iniciar sesión</h1>
          <p className="mt-1 text-muted">Entra con tu correo de INQSOL.</p>
          <LoginForm />
        </div>
      </main>
    </div>
  )
}
