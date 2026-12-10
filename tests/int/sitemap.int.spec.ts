import { describe, expect, it } from 'vitest'

import { buildSiteMap, collectRefs } from '@/components/SiteMapView/buildSiteMap'

const pages = [
  {
    id: 1,
    slug: 'home',
    _status: 'published' as const,
    title: { es: 'Inicio', en: 'Home', pt: null },
    layout: {
      es: [{ blockType: 'section', columns: [{ blocks: [{ blockType: 'button', href: '/adam#demo' }] }] }],
      en: [{ blockType: 'hero', buttons: [{ href: '/en/contacto' }] }],
    },
  },
  {
    id: 2,
    slug: 'adam',
    _status: 'published' as const,
    title: { es: 'ADAM' },
    layout: { es: [{ blockType: 'formBlock', form: 9 }, { blockType: 'image', href: 'https://adamchile.com' }] },
  },
  { id: 3, slug: 'contacto', _status: 'draft' as const, title: { es: 'Contacto', en: 'Contact' }, layout: {} },
]

describe('buildSiteMap', () => {
  const rows = buildSiteMap(pages, { es: [{ href: '/', children: [{ href: '/adam' }] }], en: [{ href: '/en' }] }, [
    { id: 9, title: 'Demo ADAM' },
  ])
  const row = (slug: string) => rows.find((r) => r.slug === slug)!

  it('lists home first, then by slug', () => {
    expect(rows.map((r) => r.slug)).toEqual(['home', 'adam', 'contacto'])
  })
  it('shows which languages exist and which are missing', () => {
    expect(row('home').locales.map((l) => l.path)).toEqual(['/', '/en'])
    expect(row('home').missingLocales).toEqual(['pt'])
    expect(row('adam').missingLocales).toEqual(['en', 'pt'])
  })
  it('reports forms, menu presence, status and links both ways', () => {
    expect(row('adam').forms).toEqual(['Demo ADAM'])
    expect(row('adam').inMenu).toEqual(['es'])
    expect(row('home').inMenu).toEqual(['es', 'en'])
    expect(row('contacto').status).toBe('draft')
    expect(row('home').linksTo).toEqual(['adam', 'contacto'])
    expect(row('adam').linkedFrom).toEqual(['home'])
  })
  it('ignores external links', () => {
    expect([...collectRefs(pages[1].layout).hrefs]).toEqual([])
  })
})
