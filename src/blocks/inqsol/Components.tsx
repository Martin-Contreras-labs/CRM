import React from 'react'

import RichText from '@/components/RichText'
import { cn } from '@/utilities/ui'
import type {
  ButtonBlock as ButtonProps,
  CardsBlock as CardsProps,
  FaqBlock as FaqProps,
  HeroBlock as HeroProps,
  HtmlBlock as HtmlProps,
  ImageBlock as ImageProps,
  LogoGridBlock as LogoGridProps,
  RichTextBlock as RichTextProps,
  StatsBlock as StatsProps,
  TestimonialsBlock as TestimonialsProps,
  VideoBlock as VideoProps,
} from '@/payload-types'

import { isExternal, resolveImage, toEmbed } from '../shared/resolve'
import { VideoPopup } from './VideoPopup'

const alignClass = (align?: string | null) =>
  align === 'center' ? 'text-center justify-center' : align === 'right' ? 'text-right justify-end' : ''

const linkProps = (href: string, newTab?: boolean | null) =>
  newTab || (isExternal(href) && !href.startsWith('mailto') && !href.startsWith('tel'))
    ? { href, target: '_blank', rel: 'noopener noreferrer' }
    : { href }

export const RichTextView: React.FC<RichTextProps> = ({ content, align }) =>
  content ? (
    <div className={cn('inq-prose', alignClass(align))}>
      <RichText data={content} enableGutter={false} enableProse={false} />
    </div>
  ) : null

export const HtmlView: React.FC<HtmlProps> = ({ code }) =>
  code ? <div className="inq-html" dangerouslySetInnerHTML={{ __html: code }} /> : null

export const ImageView: React.FC<ImageProps> = ({ image, caption, href, align, maxWidth, rounded }) => {
  const img = resolveImage(image)
  if (!img) return null
  const el = (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={img.src}
      alt={img.alt}
      width={img.width}
      height={img.height}
      loading="lazy"
      className={cn('h-auto w-full', rounded !== false && 'rounded-lg')}
      style={maxWidth ? { maxWidth } : undefined}
    />
  )
  return (
    <figure className={cn('flex flex-col', align === 'center' && 'items-center', align === 'right' && 'items-end')}>
      {href ? <a {...linkProps(href)}>{el}</a> : el}
      {caption && <figcaption className="mt-2 text-sm text-inq-muted">{caption}</figcaption>}
    </figure>
  )
}

export const VideoView: React.FC<VideoProps> = ({ url, title, description, poster, display }) => {
  const embed = toEmbed(url)
  if (!embed) return null
  const posterImg = resolveImage(poster)
  const player =
    display === 'popup' && posterImg ? (
      <VideoPopup embed={embed} poster={posterImg} title={title || ''} />
    ) : embed.kind === 'iframe' ? (
      <div className="aspect-video w-full overflow-hidden rounded-lg">
        <iframe
          src={embed.src}
          title={title || 'Video'}
          className="h-full w-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          loading="lazy"
        />
      </div>
    ) : (
      <video
        src={embed.src}
        poster={posterImg?.src}
        controls
        playsInline
        preload="metadata"
        className="aspect-video w-full rounded-lg"
      />
    )
  return (
    <div className="flex flex-col gap-3">
      {player}
      {title && display !== 'popup' && <p className="font-bold text-inq-ink">{title}</p>}
      {description && <p className="text-inq-muted">{description}</p>}
    </div>
  )
}

export const ButtonView: React.FC<ButtonProps> = ({ label, href, style, newTab, align }) => (
  <div className={cn('flex', alignClass(align))}>
    <a {...linkProps(href, newTab)} className={cn('inq-btn', `inq-btn--${style || 'primary'}`)}>
      {label}
    </a>
  </div>
)

export const StatsView: React.FC<StatsProps> = ({ items }) => (
  <dl className="grid grid-cols-2 gap-6 md:grid-cols-4">
    {(items || []).map((it, i) => (
      <div key={it.id || i} className="text-center">
        <dt className="text-4xl font-bold text-inq-brand">
          {it.prefix}
          {it.value}
          {it.suffix}
        </dt>
        {it.label && <dd className="mt-1 text-inq-muted">{it.label}</dd>}
      </div>
    ))}
  </dl>
)

export const LogoGridView: React.FC<LogoGridProps> = ({ title, logos }) => (
  <div>
    {title && <h3 className="mb-6 text-center text-xl font-bold text-inq-ink">{title}</h3>}
    <ul className="flex flex-wrap items-center justify-center gap-8">
      {(logos || []).map((l, i) => {
        const img = resolveImage(l.image)
        if (!img) return null
        // eslint-disable-next-line @next/next/no-img-element
        const el = <img src={img.src} alt={img.alt} loading="lazy" className="max-h-16 w-auto object-contain" />
        return <li key={l.id || i}>{l.href ? <a {...linkProps(l.href)}>{el}</a> : el}</li>
      })}
    </ul>
  </div>
)

export const TestimonialsView: React.FC<TestimonialsProps> = ({ title, items }) => (
  <div>
    {title && <h3 className="mb-6 text-center text-2xl font-bold text-inq-ink">{title}</h3>}
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {(items || []).map((t, i) => {
        const photo = resolveImage(t.photo)
        return (
          <blockquote key={t.id || i} className="flex flex-col gap-4 rounded-lg bg-white p-6 shadow-sm">
            <p className="italic text-inq-ink">“{t.quote}”</p>
            <footer className="mt-auto flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {photo && <img src={photo.src} alt={photo.alt} className="h-10 w-10 rounded-full object-cover" />}
              <span>
                {t.author && <strong className="block text-inq-ink">{t.author}</strong>}
                {t.role && <span className="text-sm text-inq-muted">{t.role}</span>}
              </span>
            </footer>
          </blockquote>
        )
      })}
    </div>
  </div>
)

export const FaqView: React.FC<FaqProps> = ({ title, items }) => {
  const list = items || []
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: list.map((q) => ({
      '@type': 'Question',
      name: q.question,
      acceptedAnswer: { '@type': 'Answer', text: q.answer },
    })),
  }
  return (
    <div className="mx-auto max-w-3xl">
      {title && <h2 className="mb-6 text-center text-3xl font-bold text-inq-ink">{title}</h2>}
      <div className="divide-y divide-gray-200 rounded-lg border border-gray-200 bg-white">
        {list.map((q, i) => (
          <details key={q.id || i} className="group p-5">
            <summary className="cursor-pointer list-none font-bold text-inq-ink">
              <span className="mr-2 text-inq-brand group-open:hidden">+</span>
              <span className="mr-2 hidden text-inq-brand group-open:inline">−</span>
              {q.question}
            </summary>
            <p className="mt-3 whitespace-pre-line text-inq-muted">{q.answer}</p>
          </details>
        ))}
      </div>
      {list.length > 0 && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      )}
    </div>
  )
}

export const CardsView: React.FC<CardsProps> = ({ items }) => (
  <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
    {(items || []).map((c, i) => {
      const img = resolveImage(c.image)
      return (
        <article key={c.id || i} className="flex flex-col overflow-hidden rounded-lg bg-white shadow-sm">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {img && <img src={img.src} alt={img.alt} loading="lazy" className="aspect-video w-full object-cover" />}
          <div className="flex flex-1 flex-col gap-2 p-5">
            <h3 className="text-lg font-bold text-inq-ink">{c.title}</h3>
            {c.text && <p className="text-inq-muted">{c.text}</p>}
            {c.href && (
              <a {...linkProps(c.href)} className="mt-auto font-bold text-inq-brand hover:underline">
                {c.linkLabel || 'Ver más'} →
              </a>
            )}
          </div>
        </article>
      )
    })}
  </div>
)

export const HeroView: React.FC<HeroProps> = ({ eyebrow, title, text, background, image, buttons, tone }) => {
  const bg = resolveImage(background)
  const side = resolveImage(image)
  const dark = tone !== 'light'
  return (
    <section
      className={cn('relative overflow-hidden', dark ? 'bg-inq-dark text-white' : 'bg-inq-light text-inq-ink')}
      style={bg ? { backgroundImage: `url("${bg.src}")`, backgroundSize: 'cover', backgroundPosition: 'center' } : undefined}
    >
      {bg && dark && <div className="absolute inset-0 bg-black/45" aria-hidden />}
      <div className="container relative grid items-center gap-10 py-20 md:grid-cols-2">
        <div className="flex flex-col gap-5">
          {eyebrow && <p className="text-lg italic text-inq-brand">{eyebrow}</p>}
          <h1 className="text-4xl font-bold leading-tight md:text-5xl">{title}</h1>
          {text && <p className={cn('text-lg', dark ? 'text-white/85' : 'text-inq-muted')}>{text}</p>}
          {buttons && buttons.length > 0 && (
            <div className="flex flex-wrap gap-3">
              {buttons.map((b, i) => (
                <a key={b.id || i} {...linkProps(b.href)} className={cn('inq-btn', i === 0 ? 'inq-btn--primary' : 'inq-btn--outline')}>
                  {b.label}
                </a>
              ))}
            </div>
          )}
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {side && <img src={side.src} alt={side.alt} className="mx-auto max-h-[420px] w-auto" />}
      </div>
    </section>
  )
}
