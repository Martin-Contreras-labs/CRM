import { describe, expect, it } from 'vitest'

import { backgroundOf, buildLayout, type Section } from '../../migration/import/buildLayout'
import { extractAnchors, htmlToText, needsRawHtml } from '../../migration/import/html'
import { mapModule, type MapContext } from '../../migration/import/mapModule'
import {
  buildPathMap,
  buildRedirects,
  cleanSlug,
  planPages,
  rewriteHref,
} from '../../migration/import/pages'
import { layoutFor, loadModules, loadPageList } from '../../migration/import/source'

const warnings: string[] = []
const ctx: MapContext = {
  href: (h) => h,
  formId: (g) => (g === '91177f4a-db21-4196-be32-4dccf36bea6f' ? 7 : undefined),
  warn: (m) => warnings.push(m),
}
const m = (modulePath: string, value: unknown) => mapModule({ modulePath, value }, ctx)

describe('html helpers', () => {
  it('extracts HubSpot anchors and plain text', () => {
    const { anchors, html } = extractAnchors('<a id="kardex" data-hs-anchor="true"></a>\n<h1>Hola&nbsp;mundo</h1>')
    expect(anchors).toEqual(['kardex'])
    expect(htmlToText(html)).toBe('Hola mundo')
  })
  it('keeps embeds as raw HTML', () => {
    expect(needsRawHtml('<video src="x">')).toBe(true)
    expect(needsRawHtml('<p><strong>x</strong></p>')).toBe(false)
  })
})

describe('mapModule', () => {
  it('rich text → editable rich text, with anchors lifted out', () => {
    expect(m('@hubspot/rich_text', { html: '<a id="a1" data-hs-anchor="true"></a><h2>Título</h2>' })).toEqual([
      { blockType: '__anchor', anchor: 'a1' },
      { blockType: 'richText', html: '<h2>Título</h2>' },
    ])
  })
  it('images from either image module', () => {
    expect(m('@marketplace/MakeWebBetter/Academia/modules/image', { image: { src: 'https://x/a.png', alt: 'A' } })[0]).toMatchObject({
      blockType: 'image',
      image: { url: 'https://x/a.png', alt: 'A' },
    })
    expect(m('@hubspot/linked_image', { img: { src: '//x/b.png', alt: 'B' }, link: '' })[0]).toMatchObject({
      image: { url: 'https://x/b.png' },
    })
  })
  it('video popup with cover', () => {
    expect(
      m('@marketplace/MakeWebBetter/Academia/modules/video-popup', {
        video_link: 'https://youtu.be/abc',
        image: { src: 'https://x/c.jpg', alt: 'c' },
      })[0],
    ).toMatchObject({ blockType: 'video', url: 'https://youtu.be/abc', display: 'popup', poster: { url: 'https://x/c.jpg' } })
  })
  it('buttons skip HubSpot placeholder links', () => {
    expect(m('@marketplace/MakeWebBetter/Academia/modules/button', { button: { text: 'Demo', link: { url: { href: '#demo' } } } })).toHaveLength(1)
    expect(
      m('@marketplace/MakeWebBetter/Academia/modules/button', {
        button: { text: 'Get Started', link: { url: { href: 'https://www.hubspot.com/' } } },
      }),
    ).toEqual([])
  })
  it('counters → stats, FAQ → faq, logos → logoGrid', () => {
    expect(
      m('@marketplace/MakeWebBetter/Academia/modules/counter', {
        counter_repeater: [{ counter_value: '750', counter_text: 'Obras', counter_unit: '' }],
      })[0],
    ).toEqual({ blockType: 'stats', items: [{ value: '750', suffix: undefined, label: 'Obras' }] })
    expect(
      m('/custom/content-mcp/modules/inqsol_faq_con_schema', {
        titulo: 'FAQ',
        preguntas: [{ pregunta: '¿Qué?', respuesta: 'Esto' }],
      })[0],
    ).toEqual({ blockType: 'faq', title: 'FAQ', items: [{ question: '¿Qué?', answer: 'Esto' }] })
    expect(
      m('@hubspot/logo_grid', { group_logos: [{ logo: { src: 'https://x/l.png', alt: 'L' } }] })[0],
    ).toMatchObject({ blockType: 'logoGrid', logos: [{ image: { url: 'https://x/l.png' } }] })
  })
  it('testimonials split author and role', () => {
    expect(
      m('@marketplace/MakeWebBetter/Academia/modules/testimonials', {
        testimonials_content: [{ content: '<p>Muy bueno</p>', client_information: '<h5>Ana</h5><p>Gerente</p>' }],
      })[0],
    ).toMatchObject({ items: [{ quote: 'Muy bueno', author: 'Ana', role: 'Gerente' }] })
  })
  it('forms link to the recreated form, unknown forms are skipped with a warning', () => {
    expect(m('@hubspot/form', { form: { form_id: '91177f4a-db21-4196-be32-4dccf36bea6f' } })).toEqual([
      { blockType: 'formBlock', form: 7, enableIntro: false },
    ])
    expect(m('@hubspot/form', { form: { form_id: 'nope' } })).toEqual([])
    expect(warnings.some((w) => w.includes('nope'))).toBe(true)
  })
  it('banner with breadcrumb → hero without buttons', () => {
    const [hero] = m('@marketplace/MakeWebBetter/Academia/modules/banner-layouts', {
      button_breadcrumb_choice: { select_actions: 'breadcrumb' },
      banner_content: { content: '<p><span>ADAM</span></p>', subtitle: 'Plataformas' },
      style: { background_image: { image: { src: 'https://x/bg.png' } } },
    })
    expect(hero).toMatchObject({ blockType: 'hero', title: 'ADAM', eyebrow: 'Plataformas', buttons: [] })
  })
  it('decorative modules are dropped', () => {
    expect(m('@hubspot/divider', {})).toEqual([])
    expect(m('@marketplace/MakeWebBetter/Academia/modules/spacer', {})).toEqual([])
  })
})

describe('buildLayout', () => {
  it('maps backgrounds', () => {
    expect(backgroundOf('#F3F4F8')).toBe('light')
    expect(backgroundOf('#222a35')).toBe('dark')
    expect(backgroundOf('#2cad69')).toBe('brand')
    expect(backgroundOf(undefined)).toBe('white')
  })
  it('keeps side-by-side columns inside a full-width band', () => {
    const layout = buildLayout(
      {
        band: { sectionId: 'dnd_area', parentCellName: 'dnd_area', rowIndex: 0, cellWidth: 12, cellX: 0, sectionBackgroundColor: '#F3F4F8' },
        left: { sectionId: 'dnd_area', parentCellName: 'band', rowIndex: 0, cellWidth: 6, cellX: 0 },
        right: { sectionId: 'dnd_area', parentCellName: 'band', rowIndex: 0, cellWidth: 6, cellX: 6 },
        t: { sectionId: 'dnd_area', parentCellName: 'left', rowIndex: 0, modulePath: '@hubspot/rich_text', value: { html: '<a id="x" data-hs-anchor="true"></a><p>Hola</p>' } },
        i: { sectionId: 'dnd_area', parentCellName: 'right', rowIndex: 0, modulePath: '@hubspot/linked_image', value: { img: { src: 'https://x/a.png' } } },
      },
      ctx,
    )
    expect(layout).toHaveLength(1)
    const s = layout[0] as Section
    expect(s).toMatchObject({ blockType: 'section', background: 'light', anchor: 'x' })
    expect(s.columns.map((c) => c.width)).toEqual([6, 6])
    expect(s.columns[1].blocks[0].blockType).toBe('image')
  })
  it('imports every real ADAM page module without losing the hero, FAQ or form', () => {
    const layout = buildLayout(loadModules(312447617067), ctx)
    const types = JSON.stringify(layout)
    expect(layout[0].blockType).toBe('hero')
    expect(types).toContain('"faq"')
    expect(types).toContain('"formBlock"')
    expect(types).toContain('"stats"')
  })
  it('merges a page exported in two parts (Kardex)', () => {
    const json = JSON.stringify(buildLayout(loadModules(485663936183), ctx))
    expect(json).toContain('gzT6JsWCtE8')
  })
  it('builds hand-copied pages (Webinar ADAM EN) with one section per chapter', () => {
    const layout = layoutFor(600566591564, ctx)
    expect(layout[0].blockType).toBe('hero')
    expect(layout.filter((b) => b.blockType === 'section').map((s) => (s as Section).anchor)).toContain('kardex')
  })
})

describe('page plan', () => {
  const plans = planPages(loadPageList())
  it('cleans slugs', () => {
    expect(cleanSlug('en/es-cl/webinar_adam')).toBe('webinar-adam')
    expect(cleanSlug('es-cl/')).toBe('home')
    expect(cleanSlug('kardexepp')).toBe('kardexepp')
  })
  it('pairs ES and EN versions of the same page', () => {
    const adam = plans.find((p) => p.slug === 'adam')!
    expect(adam.sources.es?.id).toBe(312447617067)
    expect(adam.sources.en?.id).toBe(600414712202)
    const home = plans.find((p) => p.slug === 'home')!
    expect(home.sources.es?.id).toBe(601623717795)
    expect(home.sources.en?.id).toBe(599653524116)
    expect(plans.find((p) => p.slug === 'webinar-adam')?.sources.en?.id).toBe(600566591564)
  })
  it('skips the unpublished clone and keeps the old home as a draft', () => {
    expect(plans.some((p) => p.sources.es?.id === 600985873825)).toBe(false)
    expect(plans.find((p) => p.slug === 'inicio-anterior')?.draft).toBe(true)
  })
  it('redirects old URLs and rewrites links', () => {
    const redirects = buildRedirects(plans)
    expect(redirects).toContainEqual({ from: '/es-cl/adam', to: '/adam' })
    expect(redirects).toContainEqual({ from: '/en/es-cl/webinar_adam', to: '/en/webinar-adam' })
    expect(redirects).toContainEqual({ from: '/es-ar', to: '/' })
    expect(redirects.some((r) => r.from === '/kardexepp')).toBe(false)
    const map = buildPathMap(plans)
    expect(rewriteHref('/es-cl/webinar_adam#kardex', map)).toBe('/webinar-adam#kardex')
    expect(rewriteHref('https://inqsol.cl/en/', map)).toBe('/en')
    expect(rewriteHref('https://adamchile.com', map)).toBe('https://adamchile.com')
  })
})

describe('blog import helpers', () => {
  it('turns HubSpot post slugs into clean URLs', async () => {
    const { cleanPostSlug } = await import('../../migration/import/blog')
    expect(cleanPostSlug('es-cl/blog/descubre-adam-tu-solución-integral')).toBe('descubre-adam-tu-solucion-integral')
    expect(cleanPostSlug('es-cl/blog/con-kárdex-digital-de-adam-🧰🛠️👷')).toBe('con-kardex-digital-de-adam')
  })
  it('keeps images from HubL modules and drops other HubL', async () => {
    const { cleanPostBody } = await import('../../migration/import/blog')
    const html = cleanPostBody(
      '<p>Hola</p><!--more-->{% module_block module "m1" path="@hubspot/linked_image" img={"src": "https://x/a.png", "alt": "A"} %}{% module_attribute "x" %}1{% end_module_attribute %}{% end_module_block %}{% form "f" %}',
    )
    expect(html).toBe('<p>Hola</p>')
    expect(cleanPostBody('{% module_block m %}<img src="https://x/a.png" alt="A">{% end_module_block %}')).toBe(
      '<p><img src="https://x/a.png" alt="A"></p>',
    )
  })
  it('redirects both encoded and plain old URLs', async () => {
    const { oldPaths } = await import('../../migration/import/blog')
    expect(oldPaths('es-cl/blog/creció')).toEqual(['/es-cl/blog/creció', '/es-cl/blog/creci%C3%B3'])
  })
})
