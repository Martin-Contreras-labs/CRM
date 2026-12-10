export const LOCALES = ['es', 'en', 'pt'] as const
export type Locale = (typeof LOCALES)[number]
export const DEFAULT_LOCALE: Locale = 'es'
export const HOME_SLUG = 'home'

export const isLocale = (value: unknown): value is Locale =>
  typeof value === 'string' && (LOCALES as readonly string[]).includes(value)

/**
 * Turns the URL segments of a public request into a locale and a page slug.
 * Spanish has no prefix (`/adam`), the others do (`/en/adam`, `/pt`).
 */
export const parsePath = (segments: string[] | undefined): { locale: Locale; slug: string } => {
  const parts = (segments ?? []).filter(Boolean).map((s) => decodeURIComponent(s))
  let locale: Locale = DEFAULT_LOCALE
  if (parts.length > 0 && isLocale(parts[0]) && parts[0] !== DEFAULT_LOCALE) {
    locale = parts.shift() as Locale
  }
  const slug = parts.length > 0 ? parts.join('/') : HOME_SLUG
  return { locale, slug }
}

/** Inverse of parsePath: the public path of a page slug in a locale. */
export const pathFor = (slug: string | null | undefined, locale: Locale = DEFAULT_LOCALE): string => {
  const prefix = locale === DEFAULT_LOCALE ? '' : `/${locale}`
  if (!slug || slug === HOME_SLUG) return prefix || '/'
  return `${prefix}/${slug}`
}
