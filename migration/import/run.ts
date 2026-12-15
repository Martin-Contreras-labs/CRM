/**
 * Imports the INQSOL website from the HubSpot exports in migration/hubspot/ into Payload.
 *
 *   pnpm import:hubspot                      # pages, forms, menu, footer, redirects
 *   pnpm import:hubspot -- --dry-run         # only prints what would be imported
 *   pnpm import:hubspot -- --download-images # also copies images into the media library
 *
 * Safe to run again: pages are matched by slug, forms by title, redirects by "from".
 * HubSpot itself is never modified.
 */
import { convertHTMLToLexical, editorConfigFactory } from '@payloadcms/richtext-lexical'

import { richEditor } from '@/blocks/inqsol/configs'
import { JSDOM } from 'jsdom'
import { getPayload, type Payload } from 'payload'
import { ensureSite, FUTURE_SITES, INQSOL_SITE } from './site'

import config from '@payload-config'

import type { TopBlock } from './buildLayout'
import { normalizeForEditor } from './html'
import type { Block, MapContext } from './mapModule'
import { buildPathMap, buildRedirects, newPath, pairKey, planPages, rewriteHref, type PagePlan } from './pages'
import { layoutFor, loadForms, loadPageList, loadSiteGlobals, type HsForm, type MenuItem } from './source'

const args = new Set(process.argv.slice(2))
const DRY = args.has('--dry-run')
const DOWNLOAD = args.has('--download-images')

// the site isn't running during the import, so there is no cache to refresh
const NO_REVALIDATE = { disableRevalidate: true }

const warnings: string[] = []
const log = (...a: unknown[]) => console.log(...a)

// ---------- forms ----------

const FORM_FIELDS = {
  es: [
    { blockType: 'text', name: 'nombre', label: 'Nombre', required: true, width: 50 },
    { blockType: 'text', name: 'apellido', label: 'Apellido', required: false, width: 50 },
    { blockType: 'email', name: 'email', label: 'Correo', required: true, width: 50 },
    { blockType: 'text', name: 'telefono', label: 'Teléfono', required: false, width: 50 },
    { blockType: 'text', name: 'empresa', label: 'Empresa', required: false, width: 100 },
    { blockType: 'textarea', name: 'mensaje', label: 'Mensaje', required: false, width: 100 },
  ],
  en: [
    { blockType: 'text', name: 'nombre', label: 'First name', required: true, width: 50 },
    { blockType: 'text', name: 'apellido', label: 'Last name', required: false, width: 50 },
    { blockType: 'email', name: 'email', label: 'Email', required: true, width: 50 },
    { blockType: 'text', name: 'telefono', label: 'Phone', required: false, width: 50 },
    { blockType: 'text', name: 'empresa', label: 'Company', required: false, width: 100 },
    { blockType: 'textarea', name: 'mensaje', label: 'Message', required: false, width: 100 },
  ],
}
const THANKS = {
  es: 'Gracias por escribirnos. Te contactaremos a la brevedad.',
  en: "Thank you for reaching out! We'll contact you shortly.",
}

const paragraph = (text: string) => ({
  root: {
    type: 'root',
    version: 1,
    direction: 'ltr' as const,
    format: '' as const,
    indent: 0,
    children: [
      {
        type: 'paragraph',
        version: 1,
        direction: 'ltr' as const,
        format: '' as const,
        indent: 0,
        textFormat: 0,
        textStyle: '',
        children: [{ type: 'text', version: 1, text, detail: 0, format: 0, mode: 'normal', style: '' }],
      },
    ],
  },
})

/** Site that receives everything imported from HubSpot. */
let siteId: number | undefined

const importForms = async (payload: Payload, forms: HsForm[]) => {
  const ids = new Map<string, number | string>()
  for (const f of forms) {
    const title = `${f.name} (HubSpot)`
    const data = {
      title,
      submitButtonLabel: f.lang === 'en' ? 'Send' : 'Enviar',
      confirmationType: 'message' as const,
      confirmationMessage: paragraph(THANKS[f.lang]),
      fields: FORM_FIELDS[f.lang],
      emails: [
        {
          emailTo: 'contacto@inqsol.cl',
          subject: `Nuevo envío: ${f.name}`,
          message: paragraph('Llegó un nuevo envío desde el sitio web. Revísalo en el panel, sección Formularios.'),
        },
      ],
    }
    Object.assign(data, { site: siteId })
    if (DRY) {
      ids.set(f.guid, `dry-${f.guid}`)
      continue
    }
    const existing = await payload.find({ collection: 'forms', where: { title: { equals: title } }, limit: 1 })
    const doc = existing.docs[0]
      ? await payload.update({ collection: 'forms', id: existing.docs[0].id, data: data as never, context: NO_REVALIDATE })
      : await payload.create({ collection: 'forms', data: data as never, context: NO_REVALIDATE })
    ids.set(f.guid, doc.id)
  }
  log(`Formularios: ${forms.length}`)
  return ids
}

// ---------- rich text + images ----------

let editorConfig: Awaited<ReturnType<typeof editorConfigFactory.fromEditor>> | undefined
const toLexical = async (html: string) => {
  editorConfig ??= await editorConfigFactory.fromEditor({ config: await config, editor: richEditor })
  return convertHTMLToLexical({ editorConfig, html: normalizeForEditor(html), JSDOM })
}

const mediaCache = new Map<string, number | string | null>()
const downloadImage = async (payload: Payload, url: string, alt: string) => {
  if (mediaCache.has(url)) return mediaCache.get(url)
  let id: number | string | null = null
  try {
    const res = await fetch(url)
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const buf = Buffer.from(await res.arrayBuffer())
    const name = decodeURIComponent(new URL(url).pathname.split('/').pop() || 'imagen')
    const doc = await payload.create({
      collection: 'media',
      data: { alt: alt || name },
      file: { data: buf, mimetype: res.headers.get('content-type') || 'image/png', name, size: buf.length },
    })
    id = doc.id
  } catch (e) {
    warnings.push(`No se pudo descargar ${url} (${(e as Error).message}); queda como URL externa`)
  }
  mediaCache.set(url, id)
  return id
}

/** Walks the layout: html → editor format, optional image download. */
const finalize = async (payload: Payload, node: unknown): Promise<unknown> => {
  if (Array.isArray(node)) return Promise.all(node.map((n) => finalize(payload, n)))
  if (!node || typeof node !== 'object') return node
  const obj = { ...(node as Record<string, unknown>) }
  if (obj.blockType === 'richText' && typeof obj.html === 'string') {
    obj.content = await toLexical(obj.html)
    delete obj.html
  }
  if (DOWNLOAD && typeof obj.url === 'string' && 'alt' in obj && /hubspotusercontent|hubfs/.test(obj.url)) {
    const id = await downloadImage(payload, obj.url, String(obj.alt ?? ''))
    if (id) obj.media = id
  }
  for (const [k, v] of Object.entries(obj)) if (typeof v === 'object') obj[k] = await finalize(payload, v)
  return obj
}

// ---------- pages ----------

const pageTitle = (plan: PagePlan, lang: 'es' | 'en') => {
  const src = plan.sources[lang]!
  const name = pairKey(src)
  return plan.slug === 'home' ? (lang === 'es' ? 'Inicio' : 'Home') : name.replace(/^Recursos - /, '')
}

const summarize = (layout: TopBlock[]) => {
  const counts = new Map<string, number>()
  const walk = (b: Block) => {
    counts.set(b.blockType, (counts.get(b.blockType) ?? 0) + 1)
    for (const c of (b.columns as { blocks: Block[] }[] | undefined) ?? []) c.blocks.forEach(walk)
  }
  layout.forEach((b) => walk(b as Block))
  return [...counts].map(([k, v]) => `${k}×${v}`).join(' ')
}

const importPages = async (payload: Payload, plans: PagePlan[], ctx: MapContext) => {
  for (const plan of plans) {
    let id: number | string | undefined
    if (!DRY) {
      const existing = await payload.find({
        collection: 'pages',
        where: { slug: { equals: plan.slug } },
        limit: 1,
        draft: true,
      })
      id = existing.docs[0]?.id
    }
    for (const lang of ['es', 'en'] as const) {
      const src = plan.sources[lang]
      if (!src) continue
      const layout = layoutFor(src.id, ctx)
      log(`  ${newPath(plan.slug, lang).padEnd(22)} ← ${src.name}: ${summarize(layout)}`)
      if (DRY) continue
      const data = {
        title: pageTitle(plan, lang),
        slug: plan.slug,
        site: siteId as number,
        layout: (await finalize(payload, layout)) as never,
        meta: { title: src.title },
        _status: plan.draft ? ('draft' as const) : ('published' as const),
      }
      const doc = id
        ? await payload.update({ collection: 'pages', id, locale: lang, data, draft: plan.draft, context: NO_REVALIDATE })
        : await payload.create({ collection: 'pages', locale: lang, data, draft: plan.draft, context: NO_REVALIDATE })
      id = doc.id
    }
  }
}

// ---------- menus, footer, redirects ----------

const EN_LABELS: Record<string, string> = {
  Inicio: 'Home',
  Sistemas: 'Systems',
  Recursos: 'Resources',
  Nosotros: 'About us',
  Historia: 'History',
  Equipo: 'Team',
  Login: 'Login',
}

const menuFor = (items: MenuItem[], lang: 'es' | 'en') => {
  const href = (it: MenuItem, parent?: MenuItem): string => {
    if (it.url) return it.url
    if (it.page) return it.page === 'blog' ? (lang === 'es' ? '/blog' : '/en/blog') : newPath(it.page === 'home' ? 'home' : it.page, lang)
    return `${parent?.page ? newPath(parent.page, lang) : ''}#${it.label.toLowerCase()}`
  }
  const label = (l: string) => (lang === 'en' ? (EN_LABELS[l] ?? l) : l)
  return items.map((it) => ({
    label: label(it.label),
    href: it.page || it.url ? href(it) : undefined,
    newTab: Boolean(it.url),
    children: (it.children ?? []).map((c) => ({ label: label(c.label), href: href(c, it), newTab: Boolean(c.url) })),
  }))
}

const importGlobals = async (payload: Payload) => {
  const g = loadSiteGlobals()
  for (const lang of ['es', 'en'] as const) {
    const nav = menuFor(g.menuEs, lang)
    if (DRY) {
      log(`  Menú ${lang}: ${nav.map((n) => n.label).join(' · ')}`)
      continue
    }
    await payload.updateGlobal({
      context: NO_REVALIDATE,
      slug: 'header',
      locale: lang,
      data: {
        logo: { url: g.logo, alt: 'INQSOL' },
        navItems: nav,
        cta: { label: lang === 'es' ? g.headerButton.text : 'Contact us', href: newPath('contacto', lang) },
      } as never,
    })
    await payload.updateGlobal({
      context: NO_REVALIDATE,
      slug: 'footer',
      locale: lang,
      data: {
        contact: g.footer.contact.map((c) => ({ kind: c.type, text: c.text, href: c.href })),
        social: g.footer.social,
        columns: [
          {
            label: lang === 'es' ? 'Navegación' : 'Navigation',
            links: nav.filter((n) => n.href).map((n) => ({ label: n.label, href: n.href })),
          },
        ],
        copyright: g.footer.copyright,
      } as never,
    })
  }
}

const importRedirects = async (payload: Payload, redirects: { from: string; to: string }[]) => {
  for (const r of redirects) {
    if (DRY) continue
    for (const from of [r.from, `${r.from}/`]) {
      const existing = await payload.find({ collection: 'redirects', where: { from: { equals: from } }, limit: 1 })
      const data = { from, to: { type: 'custom' as const, url: r.to } }
      if (existing.docs[0]) await payload.update({ collection: 'redirects', id: existing.docs[0].id, data, context: NO_REVALIDATE })
      else await payload.create({ collection: 'redirects', data, context: NO_REVALIDATE })
    }
  }
  log(`Redirecciones: ${redirects.length} (con y sin "/" final)`)
}

// ---------- main ----------

const main = async () => {
  const payload = await getPayload({ config: await config })
  if (!DRY) {
    siteId = await ensureSite(payload, INQSOL_SITE)
    for (const seed of FUTURE_SITES) await ensureSite(payload, seed)
  }
  const plans = planPages(loadPageList())
  const pathMap = buildPathMap(plans)
  const formIds = await importForms(payload, loadForms())
  const ctx: MapContext = {
    href: (h) => rewriteHref(h, pathMap),
    formId: (guid) => formIds.get(guid),
    warn: (m) => warnings.push(m),
  }
  log(`Páginas (${plans.length}):`)
  await importPages(payload, plans, ctx)
  if (!DRY) {
    // drafts only save to their version, so attach any page left without a site directly
    await payload.update({ collection: 'pages', where: { site: { exists: false } }, data: { site: siteId }, context: NO_REVALIDATE })
  }
  await importGlobals(payload)
  await importRedirects(payload, buildRedirects(plans))
  const unique = [...new Set(warnings)]
  if (unique.length) log(`\nAvisos (${unique.length}):\n- ${unique.join('\n- ')}`)
  log(DRY ? '\nSimulación: no se guardó nada.' : '\nImportación terminada.')
  process.exit(0)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
