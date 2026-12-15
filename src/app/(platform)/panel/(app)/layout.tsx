import React from 'react'

import { requireUser } from '@/platform/auth'
import { Sidebar } from '@/platform/Sidebar'

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser()
  return (
    <div className="flex h-dvh flex-col lg:flex-row">
      <a
        href="#contenido"
        className="sr-only z-50 rounded-md bg-paper px-3 py-2 font-bold focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Saltar al contenido
      </a>
      <Sidebar userName={user.name || user.email} userRole={user.role || 'editor'} />
      <main id="contenido" tabIndex={-1} className="min-w-0 flex-1 overflow-y-auto outline-none">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-8 sm:py-8">{children}</div>
      </main>
    </div>
  )
}
