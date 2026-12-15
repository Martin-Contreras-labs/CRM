import React from 'react'

import { requireUser } from '@/platform/auth'
import { Sidebar } from '@/platform/Sidebar'

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser()
  return (
    <div className="flex h-screen">
      <Sidebar userName={user.name || user.email} userRole={user.role || 'editor'} />
      <main className="min-w-0 flex-1 overflow-y-auto">
        <div className="mx-auto max-w-6xl px-8 py-8">{children}</div>
      </main>
    </div>
  )
}
