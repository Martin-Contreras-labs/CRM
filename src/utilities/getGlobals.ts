import type { Config } from 'src/payload-types'

import configPromise from '@payload-config'
import { type DataFromGlobalSlug, getPayload } from 'payload'
import { unstable_cache } from 'next/cache'

import { DEFAULT_LOCALE, type Locale } from './locale'

type Global = keyof Config['globals']

async function getGlobal<T extends Global>(slug: T, depth = 0, locale: Locale = DEFAULT_LOCALE): Promise<DataFromGlobalSlug<T>> {
  const payload = await getPayload({ config: configPromise })
  return payload.findGlobal({ slug, depth, locale, fallbackLocale: false })
}

/** Cached global per locale, invalidated by the `global_<slug>` tag. */
export const getCachedGlobal = <T extends Global>(slug: T, depth = 0, locale: Locale = DEFAULT_LOCALE) =>
  unstable_cache(async () => getGlobal<T>(slug, depth, locale), [slug, locale], {
    tags: [`global_${slug}`],
  })
