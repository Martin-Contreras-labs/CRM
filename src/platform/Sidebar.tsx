'use client'

import { BarChart3, Globe, Home, LogOut, Megaphone, Settings, Users } from 'lucide-react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import React from 'react'

import { isActive, NAV } from './nav'

const ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  home: Home,
  users: Users,
  globe: Globe,
  megaphone: Megaphone,
  chart: BarChart3,
  settings: Settings,
}

export function Sidebar({ userName, userRole }: { userName: string; userRole: string }) {
  const pathname = usePathname()
  const router = useRouter()

  const logout = async () => {
    await fetch('/api/users/logout', { method: 'POST', credentials: 'include' }).catch(() => null)
    router.replace('/login')
    router.refresh()
  }

  return (
    <aside className="flex h-full w-60 shrink-0 flex-col bg-slate text-white">
      <Link href="/" className="flex items-center gap-2.5 px-5 pt-5 pb-6">
        <span className="grid size-7 place-items-center rounded-md bg-sprout text-xs font-black">IQ</span>
        <span className="font-black">
          INQSOL <span className="font-normal text-mist">CRM</span>
        </span>
      </Link>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-6" aria-label="Menú principal">
        {NAV.map((group) => {
          const Icon = ICONS[group.icon]
          if (group.href) {
            const active = isActive(pathname, group.href)
            return (
              <Link
                key={group.label}
                href={group.href}
                aria-current={active ? 'page' : undefined}
                className={`flex items-center gap-3 rounded-md px-2.5 py-2 font-bold ${
                  active ? 'bg-slate-2 text-white' : 'text-white/85 hover:bg-slate-2'
                }`}
              >
                <Icon className={`size-4 ${active ? 'text-sprout' : 'text-mist'}`} />
                {group.label}
              </Link>
            )
          }
          const groupActive = group.items?.some((i) => isActive(pathname, i.href))
          return (
            <div key={group.label} className="pt-2">
              <div className="flex items-center gap-3 px-2.5 py-1.5 font-bold text-white/85">
                <Icon className={`size-4 ${groupActive ? 'text-sprout' : 'text-mist'}`} />
                {group.label}
              </div>
              <ul className="mt-0.5 ml-[1.15rem] border-l border-slate-line">
                {group.items?.map((item) => {
                  const active = isActive(pathname, item.href)
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        aria-current={active ? 'page' : undefined}
                        className={`-ml-px flex items-center justify-between border-l-2 py-1.5 pr-2 pl-4 text-[14px] ${
                          active
                            ? 'border-sprout bg-slate-2 font-bold text-white'
                            : 'border-transparent text-mist hover:text-white'
                        }`}
                      >
                        {item.label}
                        {item.ready === false && (
                          <span className="text-[11px] text-mist/80" title="Se construye en la fase 2">
                            pronto
                          </span>
                        )}
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </div>
          )
        })}
      </nav>

      <div className="flex items-center gap-3 border-t border-slate-line px-4 py-4">
        <span className="grid size-8 place-items-center rounded-full bg-slate-2 text-sm font-bold">
          {userName.slice(0, 1).toUpperCase()}
        </span>
        <div className="min-w-0 flex-1 leading-tight">
          <div className="truncate text-sm font-bold">{userName}</div>
          <div className="text-xs text-mist">{userRole === 'admin' ? 'Administrador' : 'Editor'}</div>
        </div>
        <button onClick={logout} className="rounded p-1.5 text-mist hover:bg-slate-2 hover:text-white" title="Cerrar sesión">
          <LogOut className="size-4" />
          <span className="sr-only">Cerrar sesión</span>
        </button>
      </div>
    </aside>
  )
}
