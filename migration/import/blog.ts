/**
 * Imports the published articles of the HubSpot blog "Artículos INQSOL" into the Posts collection.
 *
 *   HUBSPOT_TOKEN=pat-... pnpm import:blog
 *
 * HUBSPOT_TOKEN is a HubSpot private app token with the read-only scope "content". The token is
 * only used for GET requests; HubSpot is never modified. Safe to run again (matched by slug).
 * Old URLs (/es-cl/blog/<slug>) get permanent redirects to /blog/<new-slug>.
 */
import fs from 'node:fs'
import path from 'node:path'

import { convertHTMLToLexical, editorConfigFactory } from '@payloadcms/richtext-lexical'
import { JSDOM } from 'jsdom'
import { getPayload } from 'payload'
import { ensureSite, INQSOL_SITE } from './site'

import config from '@payload-config'

import { normalizeForEditor } from './html'

export type HsPostInfo = { id: number; title: string; slug: string; author: string; metaDescription: string }

/** "es-cl/blog/cómo-llegar-al-siguiente-nivel-🧰🛠️" → "como-llegar-al-siguiente-nivel" */
export const cleanPostSlug = (oldSlug: string): string =>
  (oldSlug.split('/').filter(Boolean).pop() ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

/**
 * HubSpot post bodies mix HTML with HubL modules. Image modules become <img>, every other HubL tag
 * is dropped, and the "read more" marker is removed.
 */
export const cleanPostBody = (body: string): string =>
  body
    .replace(/{%\s*module_block[\s\S]*?%}([\s\S]*?){%\s*end_module_block\s*%}/g, (_, inner: string) => {
      const src = inner.match(/src\s*=\s*["']([^"']+)["']/)?.[1]
      const alt = inner.match(/alt\s*=\s*["']([^"']*)["']/)?.[1] ?? ''
      return src ? `<p><img src="${src}" alt="${alt}"></p>` : ''
    })
    .replace(/{%[\s\S]*?%}/g, '')
    .replace(/{{[\s\S]*?}}/g, '')
    .replace(/<!--more-->/g, '')

/** Old path variants a browser may request (accented/emoji URLs can arrive encoded or not). */
export const oldPaths = (oldSlug: string): string[] => {
  const raw = '/' + oldSlug.replace(/^\/+|\/+$/g, '')
  return [...new Set([raw, encodeURI(raw)])]
}

const loadPostList = (): HsPostInfo[] =>
  JSON.parse(fs.readFileSync(path.resolve(process.cwd(), 'migration/hubspot/blog/posts.json'), 'utf8')).posts

const main = async () => {
  const token = process.env.HUBSPOT_TOKEN
  if (!token) {
    console.error('Falta HUBSPOT_TOKEN (token de app privada de HubSpot con permiso de solo lectura "content").')
    process.exit(1)
  }
  const payload = await getPayload({ config: await config })
  const editorConfig = await editorConfigFactory.default({ config: await config })
  const context = { disableRevalidate: true }
  const site = await ensureSite(payload, INQSOL_SITE)

  for (const info of loadPostList()) {
    const res = await fetch(`https://api.hubapi.com/cms/v3/blogs/posts/${info.id}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
    if (!res.ok) {
      console.error(`  ✗ ${info.title}: HubSpot respondió ${res.status}`)
      continue
    }
    const post = (await res.json()) as { postBody?: string; publishDate?: string; metaDescription?: string }
    const slug = cleanPostSlug(info.slug)
    const content = convertHTMLToLexical({
      editorConfig,
      html: normalizeForEditor(cleanPostBody(post.postBody ?? '')),
      JSDOM,
    })
    const data = {
      title: info.title,
      slug,
      site,
      content,
      publishedAt: post.publishDate,
      meta: { title: info.title, description: post.metaDescription || info.metaDescription },
      _status: 'published' as const,
    }
    const existing = await payload.find({ collection: 'posts', where: { slug: { equals: slug } }, limit: 1, draft: true })
    if (existing.docs[0]) await payload.update({ collection: 'posts', id: existing.docs[0].id, data: data as never, context })
    else await payload.create({ collection: 'posts', data: data as never, context })

    for (const from of [...oldPaths(info.slug), '/es-cl/blog']) {
      const to = from === '/es-cl/blog' ? '/blog' : `/blog/${slug}`
      const found = await payload.find({ collection: 'redirects', where: { from: { equals: from } }, limit: 1 })
      const r = { from, to: { type: 'custom' as const, url: to } }
      if (found.docs[0]) await payload.update({ collection: 'redirects', id: found.docs[0].id, data: r, context })
      else await payload.create({ collection: 'redirects', data: r, context })
    }
    console.log(`  ✓ /blog/${slug}`)
  }
  process.exit(0)
}

if (process.argv[1]?.endsWith('blog.ts')) {
  main().catch((e) => {
    console.error(e)
    process.exit(1)
  })
}
