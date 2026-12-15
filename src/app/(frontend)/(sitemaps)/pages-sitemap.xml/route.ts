import { getServerSideSitemap } from 'next-sitemap'
import { getPayload } from 'payload'
import config from '@payload-config'
import { unstable_cache } from 'next/cache'
import type { NextRequest } from 'next/server'

import { findSiteByHost } from '@/sites/requestSite'
import { normalizeDomain } from '@/sites/domains'

import { LOCALES, pathFor } from '@/utilities/locale'

const getPagesSitemap = (host: string) =>
  unstable_cache(
    async () => {
      const payload = await getPayload({ config })
      const site = await findSiteByHost(host)
      if (!site) return []
      const primary = site.domains?.find((d) => d.primary)?.domain || host
      const SITE_URL = `https://${primary}`

      const results = await payload.find({
        collection: 'pages',
        overrideAccess: false,
        draft: false,
        depth: 0,
        limit: 1000,
        pagination: false,
        where: { and: [{ _status: { equals: 'published' } }, { site: { equals: site.id } }] },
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
    ['pages-sitemap', host],
    {
      tags: ['pages-sitemap'],
    },
  )

export async function GET(request: NextRequest) {
  const host = normalizeDomain(
    request.headers.get('x-inq-host') || request.headers.get('host') || '',
  )
  const sitemap = await getPagesSitemap(host)()

  return getServerSideSitemap(sitemap)
}
