import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

import { getPlatformUser } from '@/platform/auth'
import { LoginForm } from './LoginForm'

export const metadata: Metadata = { title: 'Iniciar sesión' }

export default async function LoginPage() {
  if (await getPlatformUser()) redirect('/')
  return (
    <main className="grid min-h-screen lg:grid-cols-[1fr_minmax(420px,40%)]">
      <section className="relative hidden overflow-hidden bg-slate p-14 text-white lg:flex lg:flex-col lg:justify-between">
        <Wordmark />
        <div className="max-w-md">
          <p className="text-[2.6rem] leading-[1.1] font-black tracking-tight">
            Tus sitios, formularios y clientes en un solo lugar.
          </p>
          <p className="mt-5 text-lg text-mist">
            La plataforma de INQSOL para publicar inqsol.cl y los sitios de ADAM, MADA y NOTAVAL, y
            seguir cada contacto que llega desde ellos.
          </p>
        </div>
        <SiteRoster />
      </section>
      <section className="flex items-center justify-center bg-paper px-6 py-16">
        <div className="w-full max-w-sm">
          <div className="mb-10 lg:hidden">
            <Wordmark dark />
          </div>
          <h1 className="text-2xl font-black">Iniciar sesión</h1>
          <p className="mt-1 text-muted">Entra con tu correo de INQSOL.</p>
          <LoginForm />
        </div>
      </section>
    </main>
  )
}

function Wordmark({ dark = false }: { dark?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="grid size-8 place-items-center rounded-md bg-sprout text-sm font-black text-white">
        IQ
      </span>
      <span className={`text-lg font-black ${dark ? 'text-ink' : 'text-white'}`}>
        INQSOL <span className="font-normal opacity-70">CRM</span>
      </span>
    </div>
  )
}

/** The hosted domains, set like a list of addresses: what the platform actually runs. */
function SiteRoster() {
  const sites = ['inqsol.cl', 'adamchile.com', 'madainqsol.com', 'notaval.com']
  return (
    <ul className="space-y-2 text-sm text-mist">
      {sites.map((d, i) => (
        <li key={d} className="flex items-center gap-3">
          <span className={`size-2 rounded-full ${i === 0 ? 'bg-sprout' : 'bg-slate-line'}`} />
          {d}
        </li>
      ))}
    </ul>
  )
}
