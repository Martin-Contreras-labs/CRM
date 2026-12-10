import { describe, expect, it } from 'vitest'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'

import { RenderBlocks } from '@/blocks/RenderBlocks'
import { resolveImage, toEmbed } from '@/blocks/shared/resolve'
import type { Page } from '@/payload-types'

type Layout = NonNullable<Page['layout']>
const render = (blocks: Layout) => renderToStaticMarkup(React.createElement(RenderBlocks, { blocks }))

const section = (blocks: unknown[], extra: Record<string, unknown> = {}) =>
  ({
    blockType: 'section',
    background: 'white',
    columns: [{ width: 12, blocks }],
    ...extra,
  }) as Layout[number]

describe('resolve helpers', () => {
  it('prefers the library image over the URL', () => {
    expect(resolveImage({ media: { url: '/media/a.png', alt: 'A' }, url: 'https://x/y.png' })?.src).toBe(
      '/media/a.png',
    )
  })
  it('falls back to the external URL and fixes protocol-relative URLs', () => {
    expect(resolveImage({ url: '//cdn.example.com/a.png' })?.src).toBe('https://cdn.example.com/a.png')
  })
  it('returns null when there is no image', () => {
    expect(resolveImage({})).toBeNull()
    expect(resolveImage(null)).toBeNull()
  })
  it('turns YouTube and Vimeo links into embeds', () => {
    expect(toEmbed('https://www.youtube.com/watch?v=abcdef123')).toEqual({
      kind: 'iframe',
      src: 'https://www.youtube.com/embed/abcdef123',
    })
    expect(toEmbed('https://youtu.be/abcdef123')?.src).toBe('https://www.youtube.com/embed/abcdef123')
    expect(toEmbed('https://vimeo.com/12345')?.src).toBe('https://player.vimeo.com/video/12345')
    expect(toEmbed('https://x.com/v.mp4')).toEqual({ kind: 'file', src: 'https://x.com/v.mp4' })
  })
})

describe('RenderBlocks', () => {
  it('renders nothing for an empty layout', () => {
    expect(render([])).toBe('')
  })

  it('renders a hero with title and buttons', () => {
    const html = render([
      {
        blockType: 'hero',
        title: 'Gestión de activos ADAM',
        text: 'Texto',
        buttons: [{ label: 'Contáctanos', href: '/contacto' }],
      } as Layout[number],
    ])
    expect(html).toContain('Gestión de activos ADAM')
    expect(html).toContain('href="/contacto"')
  })

  it('renders a section with a 12-column grid and an anchor', () => {
    const html = render([
      section([{ blockType: 'html', code: '<p>hola</p>' }], { anchor: 'precios', background: 'dark' }),
    ])
    expect(html).toContain('id="precios"')
    expect(html).toContain('md:col-span-12')
    expect(html).toContain('<p>hola</p>')
    expect(html).toContain('bg-inq-dark')
  })

  it('renders an image from an external URL', () => {
    const html = render([section([{ blockType: 'image', image: { url: 'https://x.com/a.png', alt: 'Logo' } }])])
    expect(html).toContain('src="https://x.com/a.png"')
    expect(html).toContain('alt="Logo"')
  })

  it('renders an image block with no image without crashing', () => {
    expect(() => render([section([{ blockType: 'image', image: {} }])])).not.toThrow()
  })

  it('renders an inline YouTube video as an iframe', () => {
    const html = render([
      section([{ blockType: 'video', url: 'https://youtu.be/abcdef123', title: 'Demo', display: 'inline' }]),
    ])
    expect(html).toContain('https://www.youtube.com/embed/abcdef123')
  })

  it('renders a button opening external links in a new tab', () => {
    const html = render([section([{ blockType: 'button', label: 'ADAM', href: 'https://adamchile.com' }])])
    expect(html).toContain('target="_blank"')
    expect(html).toContain('ADAM')
  })

  it('renders stats, FAQ (with JSON-LD), cards, logos and testimonials', () => {
    const html = render([
      section([
        { blockType: 'stats', items: [{ prefix: '+', value: '500', label: 'clientes' }] },
        { blockType: 'faq', title: 'Preguntas', items: [{ question: '¿Qué es MADA?', answer: 'Un sistema' }] },
        { blockType: 'cards', items: [{ title: 'Kardex EPP', text: 'Control de EPP' }] },
        { blockType: 'logoGrid', title: 'Clientes', logos: [{ image: { url: 'https://x.com/l.png', alt: 'L' } }] },
        { blockType: 'testimonials', items: [{ quote: 'Excelente', author: 'Ana' }] },
      ]),
    ])
    expect(html).toContain('500')
    expect(html).toContain('¿Qué es MADA?')
    expect(html).toContain('FAQPage')
    expect(html).toContain('Kardex EPP')
    expect(html).toContain('https://x.com/l.png')
    expect(html).toContain('Excelente')
  })

  it('ignores unknown block types', () => {
    expect(() => render([section([{ blockType: 'nope' }])])).not.toThrow()
  })
})
