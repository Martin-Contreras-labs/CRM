/** Reads the HubSpot exports saved in migration/hubspot/. */
import fs from 'node:fs'
import path from 'node:path'

import { buildLayout, type TopBlock } from './buildLayout'
import type { HsModule, MapContext } from './mapModule'
import type { HsPageInfo } from './pages'

export const EXPORT_DIR = path.resolve(process.cwd(), 'migration/hubspot')

const readJson = <T>(file: string): T => JSON.parse(fs.readFileSync(path.join(EXPORT_DIR, file), 'utf8')) as T

export const loadPageList = (): HsPageInfo[] => readJson<HsPageInfo[]>('pages.json')

/** All module exports for a page: `page-<id>-N.json` (raw tool output) and `page-<id>-N.extra.json` (hand copies). */
export const loadModules = (id: number): Record<string, HsModule> => {
  const files = fs
    .readdirSync(EXPORT_DIR)
    .filter((f) => new RegExp(`^page-${id}-\\d+(\\.extra)?\\.json$`).test(f))
    .sort()
  const modules: Record<string, HsModule> = {}
  for (const f of files) {
    const data = readJson<unknown>(f)
    if (Array.isArray(data)) {
      const outer = JSON.parse((data[0] as { text: string }).text)
      Object.assign(modules, JSON.parse(outer.modulesJson).modules)
    } else {
      // hand copies only list the modules; they live in dnd_area
      for (const [k, m] of Object.entries((data as { modules: Record<string, HsModule> }).modules)) {
        modules[k] = { sectionId: 'dnd_area', cellWidth: 12, cellX: 0, ...m }
      }
    }
  }
  return modules
}

type Simple = {
  banner?: { title: string; subtitle?: string; background?: string }
  items?: { anchor?: string; title: string; subtitle?: string; video?: string; image?: string }[]
  row?: { image?: string; form?: string; message?: string; width: number }[]
}

/** Pages whose export came back too small were copied by hand into a simpler shape (`page-<id>.extra.json`). */
export const simpleLayout = (id: number, ctx: MapContext): TopBlock[] | null => {
  const file = `page-${id}.extra.json`
  if (!fs.existsSync(path.join(EXPORT_DIR, file))) return null
  const s = readJson<Simple>(file)
  const out: TopBlock[] = []
  if (s.banner) {
    out.push({
      blockType: 'hero',
      eyebrow: s.banner.subtitle,
      title: s.banner.title,
      background: s.banner.background ? { url: s.banner.background, alt: '' } : undefined,
      tone: 'dark',
      buttons: [],
    })
  }
  for (const it of s.items ?? []) {
    out.push({
      blockType: 'section',
      background: 'white',
      width: 'normal',
      anchor: it.anchor,
      columns: [
        {
          width: 6,
          blocks: [{ blockType: 'richText', html: `<h2>${it.title}</h2>${it.subtitle ? `<p>${it.subtitle}</p>` : ''}` }],
        },
        {
          width: 6,
          blocks: it.video
            ? [{ blockType: 'video', url: it.video, poster: it.image ? { url: it.image, alt: it.title } : undefined, display: 'popup' }]
            : [],
        },
      ],
    })
  }
  if (s.row) {
    out.push({
      blockType: 'section',
      background: 'white',
      width: 'normal',
      columns: s.row.map((c) => {
        const formId = c.form ? ctx.formId(c.form) : undefined
        if (c.form && !formId) ctx.warn(`Formulario ${c.form} no encontrado; se omitió`)
        return {
          width: c.width,
          blocks: c.image
            ? [{ blockType: 'image', image: { url: c.image, alt: '' }, align: 'center', rounded: false }]
            : formId
              ? [{ blockType: 'formBlock', form: formId, enableIntro: false }]
              : [],
        }
      }),
    })
  }
  return out
}

export const layoutFor = (id: number, ctx: MapContext): TopBlock[] =>
  simpleLayout(id, ctx) ?? buildLayout(loadModules(id), ctx)

export type HsForm = { guid: string; name: string; lang: 'es' | 'en' }
export const loadForms = (): HsForm[] => readJson<{ forms: HsForm[] }>('forms.json').forms

export type SiteGlobals = {
  logo: string
  headerButton: { text: string; target: string }
  footer: {
    contact: { type: 'phone' | 'email' | 'location'; text: string; href?: string }[]
    social: { platform: string; url: string }[]
    copyright: string
  }
  menuEs: MenuItem[]
}
export type MenuItem = { label: string; page?: string; url?: string; children?: MenuItem[] }
export const loadSiteGlobals = (): SiteGlobals => readJson<SiteGlobals>('site-globals.json')
