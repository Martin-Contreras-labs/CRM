import type { Site } from '@/payload-types'

export const STATUS_LABEL: Record<Site['status'], string> = {
  preparing: 'En preparación',
  live: 'Publicado',
  paused: 'Pausado',
}

export const primaryDomain = (site: Pick<Site, 'domains'>): string =>
  site.domains?.find((d) => d.primary)?.domain || site.domains?.[0]?.domain || ''

/**
 * Where to open a site from the platform. On a developer machine (platform on localhost) the
 * site's *.localhost domain is used, so nothing depends on the real DNS, which still points to HubSpot.
 */
export const previewUrl = (site: Pick<Site, 'domains'>, platformHost: string): string | null => {
  const [hostname, port] = platformHost.split(':')
  const local = hostname === 'localhost' || hostname === '127.0.0.1'
  if (local) {
    const dev = site.domains?.find((d) => d.domain.endsWith('.localhost'))
    return dev ? `http://${dev.domain}${port ? `:${port}` : ''}` : null
  }
  const domain = primaryDomain(site)
  return domain ? `https://${domain}` : null
}

const LANG: Record<string, string> = { es: 'Español', en: 'Inglés', pt: 'Portugués' }
export const languageNames = (codes: string[] | null | undefined): string =>
  (codes ?? []).map((c) => LANG[c] ?? c).join(', ')

/** Locales in which a localized title exists, e.g. { es: 'Contacto', en: 'Contact' } -> ['es','en']. */
export const titledLocales = (title: unknown): string[] =>
  title && typeof title === 'object'
    ? Object.entries(title as Record<string, string | null>)
        .filter(([, v]) => Boolean(v))
        .map(([k]) => k)
    : []

/** Best title to show for a localized document: Spanish first. */
export const displayTitle = (title: unknown): string => {
  if (typeof title === 'string') return title
  const t = (title ?? {}) as Record<string, string | null>
  return t.es || t.en || t.pt || 'Sin título'
}

const dateFmt = new Intl.DateTimeFormat('es-CL', { day: 'numeric', month: 'short', year: 'numeric' })
const timeFmt = new Intl.DateTimeFormat('es-CL', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
export const fmtDate = (iso?: string | null) => (iso ? dateFmt.format(new Date(iso)) : '')
export const fmtDateTime = (iso?: string | null) => (iso ? timeFmt.format(new Date(iso)) : '')
