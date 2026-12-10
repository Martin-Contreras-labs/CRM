'use client'
import React, { useState } from 'react'

import type { ResolvedImage } from '../shared/resolve'

type Props = {
  embed: { kind: 'iframe' | 'file'; src: string }
  poster: ResolvedImage
  title: string
}

/** A cover image with a play button; the player loads only after the click. */
export const VideoPopup: React.FC<Props> = ({ embed, poster, title }) => {
  const [open, setOpen] = useState(false)
  if (open) {
    return embed.kind === 'iframe' ? (
      <div className="aspect-video w-full overflow-hidden rounded-lg">
        <iframe
          src={`${embed.src}?autoplay=1`}
          title={title || 'Video'}
          className="h-full w-full"
          allow="autoplay; encrypted-media; picture-in-picture"
          allowFullScreen
        />
      </div>
    ) : (
      <video src={embed.src} controls autoPlay playsInline className="aspect-video w-full rounded-lg" />
    )
  }
  return (
    <button
      type="button"
      onClick={() => setOpen(true)}
      className="group relative block w-full overflow-hidden rounded-lg"
      aria-label={title ? `Reproducir: ${title}` : 'Reproducir video'}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={poster.src} alt={poster.alt} className="aspect-video w-full object-cover" loading="lazy" />
      <span className="absolute inset-0 bg-black/20 transition group-hover:bg-black/30" aria-hidden />
      <span
        className="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-inq-brand text-2xl text-white shadow-lg"
        aria-hidden
      >
        ▶
      </span>
    </button>
  )
}
