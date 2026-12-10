export type ImageValue =
  | {
      media?: unknown
      url?: string | null
      alt?: string | null
    }
  | null
  | undefined

export type ResolvedImage = { src: string; alt: string; width?: number; height?: number }

type MediaDoc = { url?: string | null; alt?: string | null; width?: number | null; height?: number | null }

const isMediaDoc = (v: unknown): v is MediaDoc => typeof v === 'object' && v !== null && 'url' in v

/** Library image first, then external URL. Returns null when neither is usable. */
export const resolveImage = (img: ImageValue): ResolvedImage | null => {
  if (!img) return null
  if (isMediaDoc(img.media) && img.media.url) {
    return {
      src: img.media.url,
      alt: img.alt || img.media.alt || '',
      width: img.media.width ?? undefined,
      height: img.media.height ?? undefined,
    }
  }
  if (img.url) {
    const src = img.url.startsWith('//') ? `https:${img.url}` : img.url
    return { src, alt: img.alt || '' }
  }
  return null
}

/** YouTube / Vimeo watch URLs to embeddable URLs; anything else is treated as a video file. */
export const toEmbed = (
  url: string | null | undefined,
): { kind: 'iframe'; src: string } | { kind: 'file'; src: string } | null => {
  if (!url) return null
  const u = url.trim()
  const yt =
    u.match(/youtu\.be\/([\w-]{6,})/) ||
    u.match(/youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/)([\w-]{6,})/)
  if (yt) return { kind: 'iframe', src: `https://www.youtube.com/embed/${yt[1]}` }
  const vimeo = u.match(/vimeo\.com\/(?:video\/)?(\d+)/)
  if (vimeo) return { kind: 'iframe', src: `https://player.vimeo.com/video/${vimeo[1]}` }
  return { kind: 'file', src: u }
}

export const isExternal = (href: string): boolean => /^(https?:)?\/\//.test(href) || /^(mailto|tel):/.test(href)
