/** Which HubSpot pages become which page in the new site, and how old URLs map to new ones. */

export type HsPageInfo = {
  id: number
  name: string
  url: string
  slug: string | null
  lang: 'es' | 'en'
  title: string
  skip?: string
}

export type PagePlan = {
  slug: string
  /** HubSpot page per language */
  sources: Partial<Record<'es' | 'en', HsPageInfo>>
  /** imported as a draft (not visible on the site) */
  draft?: boolean
}

/** The new design is the live Spanish home; the previous one is kept as a draft for reference. */
const NAME_OVERRIDES: Record<number, string> = {
  601623717795: 'Home Inqsol',
  599658582547: 'Home Inqsol (anterior)',
}
const SLUG_OVERRIDES: Record<string, string> = { 'Home Inqsol (anterior)': 'inicio-anterior' }
const DRAFT_KEYS = new Set(['Home Inqsol (anterior)'])

const LANG_PREFIX = /^(en|es-cl|es-ar|es|pt)(\/|$)/

/** "en/es-cl/webinar_adam" → "webinar-adam"; "es-cl/" → "home". */
export const cleanSlug = (oldSlug: string | null | undefined): string => {
  let s = (oldSlug ?? '').replace(/^\/+|\/+$/g, '')
  while (LANG_PREFIX.test(s)) s = s.replace(LANG_PREFIX, '')
  s = s.replace(/_/g, '-').toLowerCase()
  return s || 'home'
}

export const pairKey = (p: Pick<HsPageInfo, 'id' | 'name'>): string =>
  (NAME_OVERRIDES[p.id] ?? p.name).replace(/\s*\((ingles|inglés|english)\)\s*$/i, '').trim()

/** Groups ES/EN versions of the same page ("X" ↔ "X (Ingles)") into one plan each. */
export const planPages = (pages: HsPageInfo[]): PagePlan[] => {
  const byKey = new Map<string, PagePlan>()
  for (const p of pages) {
    if (p.skip) continue
    const key = pairKey(p)
    const plan = byKey.get(key) ?? { slug: '', sources: {} }
    if (plan.sources[p.lang]) throw new Error(`Dos páginas ${p.lang} para "${key}"`)
    plan.sources[p.lang] = p
    byKey.set(key, plan)
  }
  for (const [key, plan] of byKey) {
    plan.slug = SLUG_OVERRIDES[key] ?? cleanSlug((plan.sources.es ?? plan.sources.en)!.slug)
    if (DRAFT_KEYS.has(key)) plan.draft = true
  }
  return [...byKey.values()]
}

export const newPath = (slug: string, lang: 'es' | 'en'): string => {
  const base = slug === 'home' ? '' : slug
  return lang === 'es' ? `/${base}` : `/en${base ? `/${base}` : ''}`
}

/** Old HubSpot path (no domain) → new path, for every imported page. */
export const buildPathMap = (plans: PagePlan[]): Map<string, string> => {
  const map = new Map<string, string>()
  for (const plan of plans) {
    for (const lang of ['es', 'en'] as const) {
      const src = plan.sources[lang]
      if (!src?.slug) continue
      const old = '/' + src.slug.replace(/^\/+|\/+$/g, '')
      map.set(old, newPath(plan.slug, lang))
    }
  }
  return map
}

/** Old → new redirects (only where the URL actually changes; drafts point to home). */
export const buildRedirects = (plans: PagePlan[]): { from: string; to: string }[] => {
  const out: { from: string; to: string }[] = []
  for (const plan of plans) {
    for (const lang of ['es', 'en'] as const) {
      const src = plan.sources[lang]
      if (!src?.slug) continue
      const from = '/' + src.slug.replace(/^\/+|\/+$/g, '')
      const to = plan.draft ? newPath('home', lang) : newPath(plan.slug, lang)
      if (from !== to) out.push({ from, to })
    }
  }
  return out
}

const SITE_HOSTS = /^https?:\/\/(www\.)?inqsol\.cl/i

/** Rewrites a link from the HubSpot site to the new URL scheme; other links are left alone. */
export const rewriteHref = (href: string, pathMap: Map<string, string>): string => {
  if (!href) return href
  const internal = href.replace(SITE_HOSTS, '')
  if (!internal.startsWith('/')) return href
  const [pathPart, hash] = internal.split('#')
  const path = pathPart.split('?')[0].replace(/\/+$/, '') || '/'
  const mapped = pathMap.get(path) ?? pathMap.get(path + '/')
  if (!mapped) return internal
  return hash ? `${mapped}#${hash}` : mapped
}
