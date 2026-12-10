import type { AdminViewServerProps } from 'payload'
import { DefaultTemplate } from '@payloadcms/next/templates'
import { Gutter } from '@payloadcms/ui'
import { redirect } from 'next/navigation'
import React from 'react'

import { LOCALES } from '@/utilities/locale'

import { buildSiteMap, type SiteMapMenuInput, type SiteMapPageInput } from './buildSiteMap'
import './styles.css'

const LANG: Record<string, string> = { es: 'ES', en: 'EN', pt: 'PT' }

/** /admin/mapa-del-sitio — every page, its languages, forms, menu presence and links between pages. */
export const SiteMapView: React.FC<AdminViewServerProps> = async ({ initPageResult, params, searchParams }) => {
  const { req, visibleEntities, permissions, locale } = initPageResult
  if (!req.user) redirect('/admin/login')
  const { payload } = req
  // queries below run without `req` on purpose: the admin request's locale would override locale: 'all'

  const [pages, forms, ...headers] = await Promise.all([
    payload.find({ collection: 'pages', locale: 'all', draft: true, depth: 0, pagination: false }),
    payload.find({ collection: 'forms', depth: 0, pagination: false }),
    ...LOCALES.map((l) => payload.findGlobal({ slug: 'header', locale: l, fallbackLocale: false, depth: 0 })),
  ])
  const menu: SiteMapMenuInput = Object.fromEntries(LOCALES.map((l, i) => [l, headers[i].navItems ?? []]))
  const rows = buildSiteMap(
    pages.docs as unknown as SiteMapPageInput[],
    menu,
    forms.docs.map((f) => ({ id: f.id, title: f.title })),
  )
  const formsUsed = new Set(rows.flatMap((r) => r.forms))
  const unusedForms = forms.docs.filter((f) => !formsUsed.has(f.title))

  return (
    <DefaultTemplate
      i18n={req.i18n}
      locale={locale}
      params={params}
      payload={payload}
      permissions={permissions}
      searchParams={searchParams}
      user={req.user}
      visibleEntities={visibleEntities}
    >
      <Gutter>
        <div className="inq-sitemap">
          <h1>Mapa del sitio</h1>
          <p className="inq-sitemap__intro">
            {rows.length} páginas. Cada fila muestra en qué idiomas existe la página, si está publicada, qué formularios
            tiene, si aparece en el menú y con qué otras páginas se enlaza.
          </p>
          <table>
            <thead>
              <tr>
                <th>Página</th>
                <th>Idiomas</th>
                <th>Estado</th>
                <th>Formularios</th>
                <th>En el menú</th>
                <th>Enlaza a</th>
                <th>Enlazada desde</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td>
                    <a href={`/admin/collections/pages/${r.id}`}>{r.title}</a>
                    <div className="inq-sitemap__slug">/{r.slug === 'home' ? '' : r.slug}</div>
                  </td>
                  <td>
                    {r.locales.map((l) => (
                      <a key={l.locale} className="inq-sitemap__tag" href={l.path} target="_blank" rel="noreferrer">
                        {LANG[l.locale]}
                      </a>
                    ))}
                    {r.missingLocales.map((l) => (
                      <span key={l} className="inq-sitemap__tag inq-sitemap__tag--missing" title="Sin traducción">
                        {LANG[l]}
                      </span>
                    ))}
                  </td>
                  <td>
                    <span className={`inq-sitemap__status inq-sitemap__status--${r.status}`}>
                      {r.status === 'published' ? 'Publicada' : 'Borrador'}
                    </span>
                  </td>
                  <td>{r.forms.length ? r.forms.join(', ') : '—'}</td>
                  <td>{r.inMenu.length ? r.inMenu.map((l) => LANG[l]).join(' · ') : '—'}</td>
                  <td>{r.linksTo.length ? r.linksTo.map((s) => `/${s === 'home' ? '' : s}`).join(', ') : '—'}</td>
                  <td>{r.linkedFrom.length ? r.linkedFrom.map((s) => `/${s === 'home' ? '' : s}`).join(', ') : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {unusedForms.length > 0 && (
            <p className="inq-sitemap__intro">
              Formularios que no están en ninguna página: {unusedForms.map((f) => f.title).join(', ')}.
            </p>
          )}
        </div>
      </Gutter>
    </DefaultTemplate>
  )
}

export default SiteMapView
