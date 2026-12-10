import { getServerSideSitemap } from 'next-sitemap'
import { getPayload } from 'payload'
import config from '@payload-config'
import { unstable_cache } from 'next/cache'

import { LOCALES, pathFor } from '@/utilities/locale'

const getPagesSitemap = unstable_cache(
  async () => {
    const payload = await getPayload({ config })
    const SITE_URL =
      process.env.NEXT_PUBLIC_SERVER_URL ||
      process.env.VERCEL_PROJECT_PRODUCTION_URL ||
      'https://example.com'

    const results = await payload.find({
      collection: 'pages',
      overrideAccess: false,
      draft: false,
      depth: 0,
      limit: 1000,
      pagination: false,
      where: {
        _status: {
          equals: 'published',
        },
      },
      locale: 'all',
      select: {
        slug: true,
        title: true,
        updatedAt: true,
      },
    })

    const dateFallback = new Date().toISOString()

    const defaultSitemap = [
      {
        loc: `${SITE_URL}/blog`,
        lastmod: dateFallback,
      },
    ]

    // one entry per language that has a translation (a page exists in a language only with a title)
    const sitemap = results.docs
      .filter((page) => Boolean(page?.slug))
      .flatMap((page) => {
        const titles = (page.title ?? {}) as unknown as Record<string, string | null>
        return LOCALES.filter((l) => titles[l]).map((l) => ({
          loc: `${SITE_URL}${pathFor(page.slug, l)}`,
          lastmod: page.updatedAt || dateFallback,
        }))
      })

    return [...defaultSitemap, ...sitemap]
  },
  ['pages-sitemap'],
  {
    tags: ['pages-sitemap'],
  },
)

export async function GET() {
  const sitemap = await getPagesSitemap()

  return getServerSideSitemap(sitemap)
}
