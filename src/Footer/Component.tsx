import Link from 'next/link'
import React from 'react'

import { getCachedGlobal } from '@/utilities/getGlobals'
import { getRequestLocale } from '@/utilities/requestLocale'
import { isExternal } from '@/blocks/shared/resolve'

const ICON: Record<string, string> = { phone: '☎', email: '✉', location: '⌖' }
const SOCIAL: Record<string, string> = {
  linkedin: 'LinkedIn',
  instagram: 'Instagram',
  youtube: 'YouTube',
  facebook: 'Facebook',
  x: 'X',
}

const FooterLink: React.FC<{ href: string; children: React.ReactNode }> = ({ href, children }) =>
  isExternal(href) ? (
    <a href={href} className="hover:text-inq-brand" {...(href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
      {children}
    </a>
  ) : (
    <Link href={href} className="hover:text-inq-brand">
      {children}
    </Link>
  )

export async function Footer() {
  const locale = await getRequestLocale()
  const data = await getCachedGlobal('footer', 1, locale)()

  return (
    <footer className="mt-auto bg-inq-dark text-white/85">
      <div className="container grid gap-10 py-14 md:grid-cols-4">
        <div className="flex flex-col gap-3">
          <span className="text-2xl font-black text-inq-brand">
            In<span className="text-white">Q</span>sol
          </span>
          <ul className="flex flex-col gap-2">
            {(data?.contact || []).map((c, i) => (
              <li key={c.id || i} className="flex gap-2">
                <span aria-hidden className="text-inq-brand">
                  {ICON[c.kind || 'phone']}
                </span>
                {c.href ? <FooterLink href={c.href}>{c.text}</FooterLink> : c.text}
              </li>
            ))}
          </ul>
        </div>

        {(data?.columns || []).map((col, i) => (
          <div key={col.id || i}>
            <h2 className="mb-3 font-bold text-white">{col.label}</h2>
            <ul className="flex flex-col gap-2">
              {(col.links || []).map((l, j) => (
                <li key={l.id || j}>
                  <FooterLink href={l.href}>{l.label}</FooterLink>
                </li>
              ))}
            </ul>
          </div>
        ))}

        {data?.social && data.social.length > 0 && (
          <div>
            <h2 className="mb-3 font-bold text-white">{locale === 'en' ? 'Follow us' : locale === 'pt' ? 'Siga-nos' : 'Síguenos'}</h2>
            <ul className="flex flex-wrap gap-3">
              {data.social.map((s, i) => (
                <li key={s.id || i}>
                  <a href={s.url} target="_blank" rel="noopener noreferrer" className="rounded-full border border-white/20 px-3 py-1 text-sm hover:border-inq-brand hover:text-inq-brand">
                    {SOCIAL[s.platform] || s.platform}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
      {data?.copyright && <p className="border-t border-white/10 py-5 text-center text-sm text-white/60">{data.copyright}</p>}
    </footer>
  )
}
