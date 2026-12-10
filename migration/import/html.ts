/** Small, dependency-free HTML helpers for the HubSpot import. */

const ENTITIES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  '#39': "'",
}

export const decodeEntities = (s: string): string =>
  s
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&([a-z0-9#]+);/gi, (m, e) => ENTITIES[e.toLowerCase()] ?? m)

/** Plain text of an HTML fragment (block tags become line breaks, whitespace collapsed per line). */
export const htmlToText = (html: string | null | undefined): string =>
  decodeEntities(
    (html ?? '')
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/(p|h[1-6]|li|div)>/gi, '\n')
      .replace(/<[^>]+>/g, ''),
  )
    .split('\n')
    .map((l) => l.replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .join('\n')

/** HubSpot anchors look like <a id="x" data-hs-anchor="true"></a>. Returns the ids and the html without them. */
export const extractAnchors = (html: string): { anchors: string[]; html: string } => {
  const anchors: string[] = []
  const out = html.replace(/<a\s+[^>]*id="([^"]+)"[^>]*data-hs-anchor[^>]*>\s*<\/a>\s*/gi, (_, id) => {
    anchors.push(id)
    return ''
  })
  return { anchors, html: out.trim() }
}

/** HTML the visual editor can't represent; such content is kept as an HTML block instead. */
export const needsRawHtml = (html: string): boolean =>
  /<(iframe|script|video|audio|table|form|style|embed|object|svg)\b/i.test(html)

/** First href in a fragment. */
export const firstHref = (html: string): string | undefined => html.match(/href="([^"]+)"/i)?.[1]

/** Applies `fn` to every href="..." in a fragment. */
export const mapHrefs = (html: string, fn: (href: string) => string): string =>
  html.replace(/href="([^"]*)"/gi, (_, h) => `href="${fn(decodeEntities(h)).replace(/"/g, '&quot;')}"`)

/**
 * Makes HubSpot HTML fit the page editor: headings h5/h6 become h4, headings inside list items
 * become bold text, empty "&nbsp;" paragraphs and inline styles are dropped.
 */
export const normalizeForEditor = (html: string): string =>
  html
    .replace(/<li([^>]*)>([\s\S]*?)<\/li>/gi, (_, attrs, inner) =>
      `<li${attrs}>${inner.replace(/<h[1-6][^>]*>([\s\S]*?)<\/h[1-6]>/gi, '<strong>$1</strong> ')}</li>`,
    )
    .replace(/<(\/?)h[56]\b/gi, '<$1h4')
    .replace(/<p[^>]*>(\s|&nbsp;|<br\s*\/?>)*<\/p>/gi, '')
    .replace(/\sstyle="[^"]*"/gi, '')
