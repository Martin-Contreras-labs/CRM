'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import React, { useState } from 'react'

import type { Header } from '@/payload-types'
import type { ResolvedImage } from '@/blocks/shared/resolve'
import { isExternal } from '@/blocks/shared/resolve'
import { LOCALES, type Locale, parsePath, pathFor } from '@/utilities/locale'
import { cn } from '@/utilities/ui'

type Props = { data: Header; locale: Locale; logo: ResolvedImage | null }

const LOCALE_LABEL: Record<Locale, string> = { es: 'ES', en: 'EN', pt: 'PT' }

const NavLink: React.FC<{ href?: string | null; newTab?: boolean | null; className?: string; children: React.ReactNode }> = ({
  href,
  newTab,
  className,
  children,
}) => {
  if (!href) return <span className={className}>{children}</span>
  const external = isExternal(href)
  if (external || newTab) {
    return (
      <a href={href} className={className} {...(newTab || external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
        {children}
      </a>
    )
  }
  return (
    <Link href={href} className={className}>
      {children}
    </Link>
  )
}

export const HeaderClient: React.FC<Props> = ({ data, locale, logo }) => {
  const pathname = usePathname()
  // the mobile menu remembers the page it was opened on, so it closes by itself after navigating
  const [openOn, setOpenOn] = useState<string | null>(null)
  const open = openOn === pathname

  const { slug } = parsePath(pathname.split('/').filter(Boolean))
  const items = data?.navItems || []

  return (
    <header className="sticky top-0 z-30 border-b border-gray-100 bg-white/95 backdrop-blur">
      <div className="container flex items-center justify-between gap-6 py-3">
        <Link href={pathFor('home', locale)} className="flex shrink-0 items-center" aria-label="INQSOL, inicio">
          {logo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logo.src} alt={logo.alt || 'INQSOL'} className="h-10 w-auto" />
          ) : (
            <span className="text-2xl font-black tracking-tight text-inq-brand">
              In<span className="text-inq-ink">Q</span>sol
            </span>
          )}
        </Link>

        <button
          type="button"
          className="rounded p-2 text-inq-ink lg:hidden"
          aria-expanded={open}
          aria-controls="inq-nav"
          onClick={() => setOpenOn(open ? null : pathname)}
        >
          <span className="sr-only">Menú</span>☰
        </button>

        <nav
          id="inq-nav"
          className={cn(
            'absolute left-0 right-0 top-full flex-col gap-1 border-b border-gray-100 bg-white p-4 lg:static lg:flex lg:flex-row lg:items-center lg:gap-6 lg:border-0 lg:bg-transparent lg:p-0',
            open ? 'flex' : 'hidden',
          )}
        >
          {items.map((item, i) => (
            <div key={item.id || i} className="group relative">
              <NavLink href={item.href} newTab={item.newTab} className="block py-2 font-bold text-inq-ink hover:text-inq-brand">
                {item.label}
                {item.children && item.children.length > 0 && <span aria-hidden> ▾</span>}
              </NavLink>
              {item.children && item.children.length > 0 && (
                <ul className="pl-4 lg:invisible lg:absolute lg:left-0 lg:top-full lg:min-w-52 lg:rounded-lg lg:bg-white lg:p-2 lg:shadow-lg lg:group-hover:visible lg:group-focus-within:visible">
                  {item.children.map((child, j) => (
                    <li key={child.id || j}>
                      <NavLink href={child.href} newTab={child.newTab} className="block rounded px-3 py-2 text-inq-ink hover:bg-inq-light hover:text-inq-brand">
                        {child.label}
                      </NavLink>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}

          {data?.cta?.label && data.cta.href && (
            <NavLink href={data.cta.href} className="inq-btn inq-btn--primary mt-2 lg:mt-0">
              {data.cta.label}
            </NavLink>
          )}

          <div className="mt-2 flex gap-2 text-sm lg:mt-0" aria-label="Idioma">
            {LOCALES.map((l) => (
              <Link
                key={l}
                href={pathFor(slug, l)}
                hrefLang={l}
                className={cn('rounded px-1.5 py-0.5', l === locale ? 'bg-inq-brand text-white' : 'text-inq-muted hover:text-inq-brand')}
              >
                {LOCALE_LABEL[l]}
              </Link>
            ))}
          </div>
        </nav>
      </div>
    </header>
  )
}
