import { getServerSideSitemap } from 'next-sitemap'
import { getPayload } from 'payload'
import config from '@payload-config'
import { unstable_cache } from 'next/cache'
import type { NextRequest } from 'next/server'

import { findSiteByHost } from '@/sites/requestSite'
import { normalizeDomain } from '@/sites/domains'

const getPostsSitemap = (host: string) =>
  unstable_cache(
    async () => {
      const payload = await getPayload({ config })
      const site = await findSiteByHost(host)
      if (!site) return []
      const primary = site.domains?.find((d) => d.primary)?.domain || host
      const SITE_URL = `https://${primary}`

      const results = await payload.find({
        collection: 'posts',
        overrideAccess: false,
        draft: false,
        depth: 0,
        limit: 1000,
        pagination: false,
        where: { and: [{ _status: { equals: 'published' } }, { site: { equals: site.id } }] },
        select: {
          slug: true,
          updatedAt: true,
        },
      })

      const dateFallback = new Date().toISOString()

      const sitemap = results.docs
        ? results.docs
            .filter((post) => Boolean(post?.slug))
            .map((post) => ({
              loc: `${SITE_URL}/blog/${post?.slug}`,
              lastmod: post.updatedAt || dateFallback,
            }))
        : []

      return sitemap
    },
    ['posts-sitemap', host],
    {
      tags: ['posts-sitemap'],
    },
  )

export async function GET(request: NextRequest) {
  const host = normalizeDomain(
    request.headers.get('x-inq-host') || request.headers.get('host') || '',
  )
  const sitemap = await getPostsSitemap(host)()

  return getServerSideSitemap(sitemap)
}
