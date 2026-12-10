import type { Metadata } from 'next'

import { PayloadRedirects } from '@/components/PayloadRedirects'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { draftMode } from 'next/headers'
import React, { cache } from 'react'

import { RenderBlocks } from '@/blocks/RenderBlocks'
import { generateMeta } from '@/utilities/generateMeta'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { LOCALES, type Locale, parsePath, pathFor } from '@/utilities/locale'

type Args = {
  params: Promise<{ path?: string[] }>
}

export async function generateStaticParams() {
  const payload = await getPayload({ config: configPromise })
  const params: { path: string[] }[] = []
  for (const locale of LOCALES) {
    const pages = await payload.find({
      collection: 'pages',
      draft: false,
      locale,
      limit: 1000,
      overrideAccess: false,
      pagination: false,
      select: { slug: true, title: true },
    })
    for (const doc of pages.docs) {
      if (!doc.title) continue
      const path = pathFor(doc.slug, locale).split('/').filter(Boolean)
      params.push({ path })
    }
  }
  return params
}

export default async function Page({ params: paramsPromise }: Args) {
  const { isEnabled: draft } = await draftMode()
  const { path } = await paramsPromise
  const { locale, slug } = parsePath(path)
  const url = '/' + (path || []).join('/')

  const page = await queryPage({ slug, locale })

  if (!page) {
    return <PayloadRedirects url={url} />
  }

  return (
    <article>
      {/* Allows redirects for valid pages too */}
      <PayloadRedirects disableNotFound url={url} />
      {draft && <LivePreviewListener />}
      <RenderBlocks blocks={page.layout} />
    </article>
  )
}

export async function generateMetadata({ params: paramsPromise }: Args): Promise<Metadata> {
  const { path } = await paramsPromise
  const { locale, slug } = parsePath(path)
  const page = await queryPage({ slug, locale })
  return generateMeta({ doc: page, locale })
}

/** A page exists in a locale only if it has a title in that locale (no fallback to Spanish). */
const queryPage = cache(async ({ slug, locale }: { slug: string; locale: Locale }) => {
  const { isEnabled: draft } = await draftMode()
  const payload = await getPayload({ config: configPromise })
  const result = await payload.find({
    collection: 'pages',
    draft,
    locale,
    fallbackLocale: false,
    limit: 1,
    pagination: false,
    overrideAccess: draft,
    where: { slug: { equals: slug } },
  })
  const doc = result.docs?.[0]
  return doc && doc.title ? doc : null
})
