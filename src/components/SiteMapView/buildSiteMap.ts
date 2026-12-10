import { DEFAULT_LOCALE, LOCALES, type Locale, parsePath, pathFor } from '@/utilities/locale'

/** One page as loaded with `locale: 'all'`: localized fields are objects keyed by locale. */
export type SiteMapPageInput = {
  id: number | string
  slug?: string | null
  _status?: 'draft' | 'published' | null
  title?: Partial<Record<Locale, string | null>> | null
  layout?: Partial<Record<Locale, unknown>> | null
}

export type SiteMapMenuInput = Partial<Record<Locale, { href?: string | null; children?: { href?: string | null }[] | null }[] | null>>

export type SiteMapFormInput = { id: number | string; title: string }

export type SiteMapRow = {
  id: number | string
  slug: string
  title: string
  status: 'draft' | 'published'
  /** languages that have a translation, with their public path */
  locales: { locale: Locale; path: string; title: string }[]
  missingLocales: Locale[]
  forms: string[]
  inMenu: Locale[]
  /** other pages this one links to (by slug) */
  linksTo: string[]
  /** pages that link to this one (by slug) */
  linkedFrom: string[]
}

/** Every internal link and form reference anywhere inside a layout (blocks, rich text, buttons). */
export const collectRefs = (node: unknown, out = { hrefs: new Set<string>(), forms: new Set<string>() }) => {
  if (Array.isArray(node)) node.forEach((n) => collectRefs(n, out))
  else if (node && typeof node === 'object') {
    const o = node as Record<string, unknown>
    for (const key of ['href', 'url']) {
      const v = o[key]
      if (typeof v === 'string' && v.startsWith('/') && !v.startsWith('//')) out.hrefs.add(v)
    }
    if (o.blockType === 'formBlock' && o.form != null) {
      const f = o.form as { id?: unknown } | number | string
      out.forms.add(String(typeof f === 'object' ? f.id : f))
    }
    for (const v of Object.values(o)) if (v && typeof v === 'object') collectRefs(v, out)
  }
  return out
}

const slugOfHref = (href: string): string => {
  const path = href.split(/[?#]/)[0]
  return parsePath(path.split('/').filter(Boolean)).slug
}

export const buildSiteMap = (
  pages: SiteMapPageInput[],
  menu: SiteMapMenuInput,
  forms: SiteMapFormInput[],
): SiteMapRow[] => {
  const formTitle = new Map(forms.map((f) => [String(f.id), f.title]))
  const slugs = new Set(pages.map((p) => p.slug).filter(Boolean) as string[])

  const menuSlugs = new Map<Locale, Set<string>>()
  for (const locale of LOCALES) {
    const set = new Set<string>()
    for (const item of menu[locale] ?? []) {
      for (const href of [item.href, ...(item.children ?? []).map((c) => c.href)]) {
        if (href && href.startsWith('/')) set.add(slugOfHref(href))
      }
    }
    menuSlugs.set(locale, set)
  }

  const rows: SiteMapRow[] = pages
    .filter((p) => p.slug)
    .map((p) => {
      const slug = p.slug!
      const locales = LOCALES.filter((l) => p.title?.[l]).map((l) => ({ locale: l, path: pathFor(slug, l), title: p.title![l]! }))
      const refs = collectRefs(Object.values(p.layout ?? {}))
      const linksTo = [...new Set([...refs.hrefs].map(slugOfHref))].filter((s) => s !== slug && slugs.has(s)).sort()
      return {
        id: p.id,
        slug,
        title: p.title?.[DEFAULT_LOCALE] || locales[0]?.title || slug,
        status: p._status === 'draft' ? 'draft' : 'published',
        locales,
        missingLocales: LOCALES.filter((l) => !p.title?.[l]),
        forms: [...refs.forms].map((id) => formTitle.get(id) ?? `#${id}`).sort(),
        inMenu: LOCALES.filter((l) => menuSlugs.get(l)!.has(slug)),
        linksTo,
        linkedFrom: [],
      }
    })

  const bySlug = new Map(rows.map((r) => [r.slug, r]))
  for (const r of rows) for (const target of r.linksTo) bySlug.get(target)?.linkedFrom.push(r.slug)
  rows.forEach((r) => r.linkedFrom.sort())

  return rows.sort((a, b) => (a.slug === 'home' ? -1 : b.slug === 'home' ? 1 : a.slug.localeCompare(b.slug)))
}
