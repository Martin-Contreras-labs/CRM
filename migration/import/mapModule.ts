/** Turns one HubSpot drag-and-drop module into blocks of the new editor. */
import { extractAnchors, firstHref, htmlToText, mapHrefs, needsRawHtml } from './html'

export type HsModule = {
  modulePath?: string
  cellWidth?: number
  cellX?: number
  rowIndex?: number
  parentCellName?: string
  sectionId?: string
  sectionBackgroundColor?: string
  source?: string
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  value?: any
}

/**
 * A block as stored in Payload. `richText` blocks carry `html` here; the runner converts it to the
 * editor's format. `anchor` is lifted onto the section by buildLayout.
 */
export type Block = { blockType: string; [k: string]: unknown }

export type MapContext = {
  /** old site link → new site link */
  href: (h: string) => string
  /** HubSpot form guid → Payload form id */
  formId: (guid: string) => number | string | undefined
  warn: (msg: string) => void
}

type Img = { src?: string; alt?: string | null } | undefined

const image = (img: Img) =>
  img?.src ? { url: img.src.startsWith('//') ? `https:${img.src}` : img.src, alt: img.alt ?? '' } : undefined

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const linkOf = (l: any): { href?: string; newTab: boolean } => ({
  href: l?.url?.href || undefined,
  newTab: Boolean(l?.open_in_new_tab),
})

const isPlaceholderLink = (href?: string) => !href || /hubspot\.com\/?$/.test(href)

/** HTML → richText (editable) or html (kept verbatim) block, with HubSpot anchors pulled out. */
export const htmlBlock = (html: string, ctx: MapContext): Block[] => {
  const { anchors, html: rest } = extractAnchors(html)
  const out: Block[] = anchors.map((a) => ({ blockType: '__anchor', anchor: a }))
  const fixed = mapHrefs(rest, ctx.href)
  if (!htmlToText(fixed) && !/<(img|iframe|video)\b/i.test(fixed)) return out
  out.push(needsRawHtml(fixed) ? { blockType: 'html', code: fixed } : { blockType: 'richText', html: fixed })
  return out
}

const buttons = (
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  ctas: any[],
  ctx: MapContext,
): Block[] =>
  ctas
    .filter((c) => c && c.type !== 'none' && c.text && !isPlaceholderLink(c.link?.url?.href))
    .map((c) => ({
      blockType: 'button',
      label: c.text,
      href: ctx.href(c.link.url.href),
      newTab: Boolean(c.link?.open_in_new_tab),
      style: String(c.style ?? '').startsWith('outline') ? 'outline' : 'primary',
      align: 'left',
    }))

const SKIP = [
  '@hubspot/divider',
  '/modules/spacer',
  '/modules/blog-related-posts',
  '/modules/header-',
  '/modules/footer-',
  '/modules/logo',
  '/modules/menu',
  '/modules/social-follow',
]

export const mapModule = (m: HsModule, ctx: MapContext): Block[] => {
  const path = m.modulePath ?? ''
  const v = m.value ?? {}
  const idAnchor: Block[] =
    v.module_id_group?.enable_module_id && v.module_id_group.enter_module_id
      ? [{ blockType: '__anchor', anchor: v.module_id_group.enter_module_id }]
      : []
  const out = (...blocks: Block[]) => [...idAnchor, ...blocks]

  if (SKIP.some((s) => path.includes(s))) return []

  if (path === '@hubspot/rich_text') return out(...htmlBlock(v.html ?? '', ctx))
  if (path === '@hubspot/text') return v.value ? out(...htmlBlock(`<p>${v.value}</p>`, ctx)) : []
  if (path === '@hubspot/header') {
    const tag = /^h[1-6]$/.test(v.header_tag) ? v.header_tag : 'h2'
    return v.value ? out(...htmlBlock(`<${tag}>${v.value}</${tag}>`, ctx)) : []
  }

  if (path.endsWith('/modules/title-content')) {
    const html = (v.subtitle ? `<p><em>${v.subtitle}</em></p>` : '') + (v.content ?? '')
    return out(...htmlBlock(html, ctx), ...buttons([v.primary_cta, v.secondary_cta], ctx))
  }

  if (path.endsWith('/modules/banner-layouts')) {
    const c = v.banner_content ?? {}
    const title = htmlToText(c.content).replace(/\n/g, ' ')
    if (!title) return []
    return out({
      blockType: 'hero',
      eyebrow: c.subtitle || undefined,
      title,
      background: image(v.style?.background_image?.image),
      tone: 'dark',
      buttons:
        v.button_breadcrumb_choice?.select_actions === 'breadcrumb'
          ? []
          : buttons([c.primary_cta, c.secondary_cta], ctx).map((b) => ({ label: b.label, href: b.href })),
    })
  }

  if (path.endsWith('/modules/image') || path === '@hubspot/linked_image') {
    const img = image(path === '@hubspot/linked_image' ? v.img : v.image)
    if (!img) return []
    const href = typeof v.link === 'string' ? v.link : v.link?.url?.href
    return out({
      blockType: 'image',
      image: img,
      href: href ? ctx.href(href) : undefined,
      align: 'center',
      rounded: true,
    })
  }

  if (path.endsWith('/modules/video-popup')) {
    if (!v.video_link) return []
    return out({ blockType: 'video', url: v.video_link, poster: image(v.image), display: 'popup' })
  }

  if (path === '@hubspot/video' || path === '@hubspot/video_prototype') {
    const e = v.embed_field ?? {}
    if (e.oembed_url) return out({ blockType: 'video', url: e.oembed_url, title: e.title, display: 'inline' })
    if (e.embed_html) return out({ blockType: 'html', code: e.embed_html })
    return []
  }

  if (path.endsWith('/modules/button')) {
    const { href, newTab } = linkOf(v.button?.link)
    if (!v.button?.text || isPlaceholderLink(href)) return []
    return out({
      blockType: 'button',
      label: v.button.text,
      href: ctx.href(href!),
      newTab,
      style: String(v.button.style ?? '').startsWith('outline') ? 'outline' : 'primary',
      align: v.style?.alignment?.alignment_desktop_ === 'center' ? 'center' : 'left',
    })
  }

  if (path.endsWith('/modules/counter')) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const items = (v.counter_repeater ?? []).map((c: any) => ({
      value: String(c.counter_value ?? ''),
      suffix: c.counter_unit || undefined,
      label: c.counter_text || undefined,
    }))
    return items.length ? out({ blockType: 'stats', items }) : []
  }

  if (path === '@hubspot/logo_grid' || path.endsWith('/modules/our-partners')) {
    const raw = path === '@hubspot/logo_grid' ? v.group_logos : v.partner_content
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const logos = (raw ?? []).flatMap((l: any) => {
      const img = image(l.logo)
      if (!img) return []
      const href = l.partner_logo_link?.url?.href
      return [{ image: img, href: href ? ctx.href(href) : undefined }]
    })
    return logos.length ? out({ blockType: 'logoGrid', logos }) : []
  }

  if (path.endsWith('/modules/testimonials')) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const items = (v.testimonials_content ?? []).flatMap((t: any) => {
      const quote = htmlToText(t.content)
      if (!quote) return []
      const [author, ...role] = htmlToText(t.client_information).split('\n')
      return [{ quote, author, role: role.join(' · ') || undefined, photo: image(t.image) }]
    })
    return items.length ? out({ blockType: 'testimonials', items }) : []
  }

  if (path.includes('inqsol_faq')) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const items = (v.preguntas ?? []).map((q: any) => ({ question: q.pregunta, answer: htmlToText(q.respuesta) }))
    return items.length ? out({ blockType: 'faq', title: v.titulo || undefined, items }) : []
  }

  if (path.endsWith('/modules/icon-box')) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const items = (v.icon_box_repeater ?? []).flatMap((b: any) => {
      const title = htmlToText(b.content).split('\n')[0]
      if (!title) return []
      const href = firstHref(b.content ?? '')
      return [{ title, text: htmlToText(b.content).split('\n').slice(1).join(' ') || undefined, href: href ? ctx.href(href) : undefined }]
    })
    return items.length ? out({ blockType: 'cards', items }) : []
  }

  if (path.endsWith('/modules/our-team')) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const items = (v.team_member ?? []).map((t: any) => ({
      image: image(t.image),
      title: t.members_name,
      text: t.designation || undefined,
      href: t.details_page?.link?.url?.href || undefined,
      linkLabel: t.details_page?.link?.url?.href ? 'LinkedIn' : undefined,
    }))
    return items.length ? out({ blockType: 'cards', items }) : []
  }

  if (path.endsWith('/modules/listing-layouts')) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const items = (v.listing_content ?? []).map((l: any) => {
      const href = l.button?.link?.url?.href
      return {
        image: image(l.image),
        title: l.title,
        text: htmlToText(l.description) || undefined,
        href: href ? ctx.href(href) : undefined,
        linkLabel: l.button?.text || undefined,
      }
    })
    return items.length ? out({ blockType: 'cards', items }) : []
  }

  if (path.includes('Timeline')) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const items = (v.timeline ?? []).map((t: any) => ({ title: t.timeline_title, text: t.timeline_content }))
    const intro = v.top_text?.content ? htmlBlock(v.top_text.content, ctx) : []
    return out(...intro, ...(items.length ? [{ blockType: 'cards', items }] : []))
  }

  if (path === '@hubspot/form' || path.endsWith('/modules/form')) {
    const f = path === '@hubspot/form' ? v.form : v.multiple_field_form?.form_id ? v.multiple_field_form : v.single_field_inline_button
    const id = f?.form_id ? ctx.formId(f.form_id) : undefined
    if (!id) {
      ctx.warn(`Formulario ${f?.form_id || '(sin id)'} no encontrado; se omitió`)
      return idAnchor
    }
    const title = v.form_title || v.title
    return out(...(title ? htmlBlock(`<h3>${title}</h3>`, ctx) : []), { blockType: 'formBlock', form: id, enableIntro: false })
  }

  if (path) ctx.warn(`Módulo sin equivalente: ${path}`)
  return idAnchor
}
