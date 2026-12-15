import configPromise from '@payload-config'
import { headers } from 'next/headers'
import { getPayload, type Where } from 'payload'
import { cache } from 'react'

import type { Site } from '@/payload-types'
import { normalizeDomain } from './domains'

/** Host of the current request, as set by the proxy. */
export const getRequestHost = async (): Promise<string> => {
  const h = await headers()
  return normalizeDomain(h.get('x-inq-host') || h.get('host') || '')
}

export const findSiteByHost = cache(async (host: string): Promise<Site | null> => {
  if (!host) return null
  const payload = await getPayload({ config: configPromise })
  const result = await payload.find({
    collection: 'sites',
    where: { 'domains.domain': { equals: normalizeDomain(host) } },
    limit: 1,
    depth: 1,
    pagination: false,
  })
  return result.docs[0] ?? null
})

/** The hosted website this request is for, or null when the host belongs to no site. */
export const getRequestSite = async (): Promise<Site | null> =>
  findSiteByHost(await getRequestHost())

/** Where-clause restricting a query to one site's content. */
export const siteWhere = (site: Pick<Site, 'id'> | null): Where =>
  site ? { site: { equals: site.id } } : { id: { exists: false } }
