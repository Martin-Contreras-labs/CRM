import type { Form, FormSubmission, Site } from '@/payload-types'
import { getPayloadClient } from './auth'
import { displayTitle, titledLocales } from './sites'

const idOf = (v: unknown): number | null =>
  typeof v === 'number' ? v : v && typeof v === 'object' && 'id' in v ? Number((v as { id: number }).id) : null

export type SiteOverview = { site: Site; pages: number; forms: number; submissions: number }

/** Every site with how much content and traffic it has. Small volumes (a handful of sites), so counted in memory. */
export async function getSitesOverview(): Promise<SiteOverview[]> {
  const payload = await getPayloadClient()
  const [sites, pages, forms, subs] = await Promise.all([
    payload.find({ collection: 'sites', pagination: false, depth: 0, sort: 'createdAt' }),
    payload.find({ collection: 'pages', pagination: false, depth: 0, draft: true, select: { site: true } }),
    payload.find({ collection: 'forms', pagination: false, depth: 0, select: { site: true } }),
    payload.find({ collection: 'form-submissions', pagination: false, depth: 0, select: { form: true } }),
  ])
  const formSite = new Map(forms.docs.map((f) => [f.id, idOf(f.site)]))
  return sites.docs.map((site) => ({
    site,
    pages: pages.docs.filter((p) => idOf(p.site) === site.id).length,
    forms: forms.docs.filter((f) => idOf(f.site) === site.id).length,
    submissions: subs.docs.filter((s) => formSite.get(idOf(s.form) ?? -1) === site.id).length,
  }))
}

export async function getRecentSubmissions(limit = 8) {
  const payload = await getPayloadClient()
  const res = await payload.find({ collection: 'form-submissions', limit, depth: 1, sort: '-createdAt' })
  return res.docs as (FormSubmission & { form: Form })[]
}

/** The most person-like value in a submission: name, then email, then the first answer. */
export const submitterOf = (s: Pick<FormSubmission, 'submissionData'>): { who: string; email?: string } => {
  const data = s.submissionData ?? []
  const find = (re: RegExp) => data.find((d) => re.test(d.field))?.value
  const email = find(/mail|correo/i)
  const name = [find(/^(first|nombre)/i), find(/^(last|apellido)/i)].filter(Boolean).join(' ')
  return { who: name || email || data[0]?.value || 'Sin datos', email: email || undefined }
}

export type PageRow = {
  id: number
  title: string
  slug: string
  site: number | null
  status: 'draft' | 'published'
  locales: string[]
  updatedAt: string
}

/** Pages (all languages at once) for the content tables, optionally for one site. */
export async function getPageRows(siteId?: number): Promise<PageRow[]> {
  const payload = await getPayloadClient()
  const res = await payload.find({
    collection: 'pages',
    locale: 'all',
    draft: true,
    depth: 0,
    pagination: false,
    sort: 'slug',
    where: siteId ? { site: { equals: siteId } } : undefined,
    select: { title: true, slug: true, site: true, _status: true, updatedAt: true },
  })
  return res.docs.map((p) => {
    const title = p.title as unknown
    return {
      id: p.id,
      title: displayTitle(title),
      slug: p.slug,
      site: idOf(p.site),
      status: (p._status ?? 'draft') as PageRow['status'],
      locales: titledLocales(title),
      updatedAt: p.updatedAt,
    }
  })
}

export async function getFormRows(siteId?: number) {
  const payload = await getPayloadClient()
  const [forms, subs] = await Promise.all([
    payload.find({
      collection: 'forms',
      pagination: false,
      depth: 0,
      sort: 'title',
      where: siteId ? { site: { equals: siteId } } : undefined,
      select: { title: true, site: true, fields: true, updatedAt: true },
    }),
    payload.find({ collection: 'form-submissions', pagination: false, depth: 0, select: { form: true, createdAt: true } }),
  ])
  return forms.docs.map((f) => {
    const mine = subs.docs.filter((s) => idOf(s.form) === f.id)
    return {
      id: f.id,
      title: f.title,
      site: idOf(f.site),
      fields: f.fields?.length ?? 0,
      submissions: mine.length,
      lastSubmission: mine.map((s) => s.createdAt).sort().at(-1) ?? null,
    }
  })
}

export async function getSiteNames(): Promise<Map<number, string>> {
  const payload = await getPayloadClient()
  const res = await payload.find({ collection: 'sites', pagination: false, depth: 0, sort: 'createdAt', select: { name: true } })
  return new Map(res.docs.map((s) => [s.id, s.name]))
}
