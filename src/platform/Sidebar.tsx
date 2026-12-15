'use client'

import { BarChart3, Globe, Home, LogOut, Megaphone, Menu, Settings, Users, X } from 'lucide-react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import React, { useEffect, useRef } from 'react'

import { isActive, NAV } from './nav'
import { Wordmark } from './Wordmark'

const ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  home: Home,
  users: Users,
  globe: Globe,
  megaphone: Megaphone,
  chart: BarChart3,
  settings: Settings,
}

type Props = { userName: string; userRole: string }

/** Fixed sidebar from 1024px up; below that a top bar whose menu opens as a modal <dialog> (Escape closes it). */
export function Sidebar(props: Props) {
  const pathname = usePathname()
  const dialog = useRef<HTMLDialogElement>(null)

  // close the drawer after navigating
  useEffect(() => {
    dialog.current?.close()
  }, [pathname])

  return (
    <>
      <aside className="hidden h-full w-60 shrink-0 lg:flex">
        <NavPanel {...props} />
      </aside>
      <header className="flex items-center justify-between bg-slate px-4 py-3 lg:hidden">
        <Link href="/">
          <Wordmark />
        </Link>
        <button
          type="button"
          aria-label="Abrir menú"
          aria-haspopup="dialog"
          onClick={() => dialog.current?.showModal()}
          className="rounded-md p-2 text-white transition-colors duration-150 hover:bg-slate-2"
        >
          <Menu className="size-5" />
        </button>
      </header>
      <dialog
        ref={dialog}
        aria-label="Menú principal"
        className="m-0 h-full max-h-none w-72 max-w-[85vw] bg-slate p-0 backdrop:bg-slate/60 lg:hidden"
      >
        <div className="relative flex h-full">
          <button
            type="button"
            aria-label="Cerrar menú"
            onClick={() => dialog.current?.close()}
            className="absolute top-4 right-3 z-10 rounded-md p-1.5 text-mist transition-colors duration-150 hover:bg-slate-2 hover:text-white"
          >
            <X className="size-5" />
          </button>
          <NavPanel {...props} />
        </div>
      </dialog>
    </>
  )
}

function NavPanel({ userName, userRole }: Props) {
  const pathname = usePathname()
  const router = useRouter()

  const logout = async () => {
    await fetch('/api/users/logout', { method: 'POST', credentials: 'include' }).catch(() => null)
    router.replace('/login')
    router.refresh()
  }

  return (
    <div className="flex h-full w-full flex-col bg-slate text-white">
      <Link href="/" className="px-5 pt-5 pb-6">
        <Wordmark />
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
                className={`flex min-h-11 items-center gap-3 rounded-md px-2.5 font-bold transition-colors duration-150 pointer-fine:min-h-9 ${
                  active ? 'bg-slate-2 text-white' : 'text-white hover:bg-slate-2'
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
              <div className="flex items-center gap-3 px-2.5 py-1.5 font-bold text-white">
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
                        className={`-ml-px flex min-h-11 items-center justify-between border-l-2 pr-2 pl-4 text-[15px] transition-colors duration-150 pointer-fine:min-h-8 pointer-fine:text-[14px] ${
                          active
                            ? 'border-sprout bg-slate-2 font-bold text-white'
                            : 'border-transparent text-mist hover:text-white'
                        }`}
                      >
                        {item.label}
                        {item.ready === false && (
                          <span className="text-[12px] text-mist" title="Se construye en la fase 2">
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

      <footer className="flex items-center gap-3 border-t border-slate-line px-4 py-4">
        <span className="grid size-8 place-items-center rounded-full bg-slate-2 text-sm font-bold">
          {userName.slice(0, 1).toUpperCase()}
        </span>
        <div className="min-w-0 flex-1 leading-tight">
          <div className="truncate text-sm font-bold">{userName}</div>
          <div className="text-xs text-mist">{userRole === 'admin' ? 'Administrador' : 'Editor'}</div>
        </div>
        <button
          type="button"
          onClick={logout}
          aria-label="Cerrar sesión"
          title="Cerrar sesión"
          className="rounded-md p-1.5 text-mist transition-colors duration-150 hover:bg-slate-2 hover:text-white"
        >
          <LogOut className="size-4" />
        </button>
      </footer>
    </div>
  )
}
