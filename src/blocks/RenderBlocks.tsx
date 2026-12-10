import React from 'react'

import type { Page, SectionBlock } from '@/payload-types'
import { cn } from '@/utilities/ui'

import { FormBlock } from '@/blocks/Form/Component'
import {
  ButtonView,
  CardsView,
  FaqView,
  HeroView,
  HtmlView,
  ImageView,
  LogoGridView,
  RichTextView,
  StatsView,
  TestimonialsView,
  VideoView,
} from '@/blocks/inqsol/Components'

type LayoutBlock = NonNullable<Page['layout']>[number]
type LeafBlock = NonNullable<NonNullable<SectionBlock['columns']>[number]['blocks']>[number]

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const leafComponents: Record<string, React.FC<any>> = {
  richText: RichTextView,
  html: HtmlView,
  image: ImageView,
  video: VideoView,
  button: ButtonView,
  stats: StatsView,
  logoGrid: LogoGridView,
  testimonials: TestimonialsView,
  faq: FaqView,
  cards: CardsView,
  formBlock: FormBlock,
}

const sectionBg: Record<string, string> = {
  white: 'bg-white text-inq-ink',
  light: 'bg-inq-light text-inq-ink',
  dark: 'bg-inq-dark text-white inq-on-dark',
  brand: 'bg-inq-brand text-white inq-on-dark',
}

const colSpan: Record<number, string> = {
  1: 'md:col-span-1',
  2: 'md:col-span-2',
  3: 'md:col-span-3',
  4: 'md:col-span-4',
  5: 'md:col-span-5',
  6: 'md:col-span-6',
  7: 'md:col-span-7',
  8: 'md:col-span-8',
  9: 'md:col-span-9',
  10: 'md:col-span-10',
  11: 'md:col-span-11',
  12: 'md:col-span-12',
}

export const RenderLeaf: React.FC<{ block: LeafBlock }> = ({ block }) => {
  const Component = leafComponents[block.blockType]
  if (!Component) return null
  return <Component {...block} />
}

export const Section: React.FC<SectionBlock> = ({ background, width, anchor, columns }) => (
  <section id={anchor || undefined} className={cn('py-16', sectionBg[background || 'white'])}>
    <div
      className={cn(
        width === 'full' ? 'px-4' : 'container',
        width === 'narrow' && 'max-w-4xl',
        'grid grid-cols-1 gap-8 md:grid-cols-12',
      )}
    >
      {(columns || []).map((col, i) => (
        <div key={col.id || i} className={cn('flex flex-col gap-6', colSpan[Math.min(12, Math.max(1, col.width || 12))])}>
          {(col.blocks || []).map((b, j) => (
            <RenderLeaf key={b.id || j} block={b} />
          ))}
        </div>
      ))}
    </div>
  </section>
)

export const RenderBlocks: React.FC<{ blocks: LayoutBlock[] | null | undefined }> = ({ blocks }) => {
  if (!blocks || blocks.length === 0) return null
  return (
    <>
      {blocks.map((block, index) => {
        const key = block.id || index
        if (block.blockType === 'hero') return <HeroView key={key} {...block} />
        if (block.blockType === 'section') return <Section key={key} {...block} />
        return (
          <section key={key} className="py-10">
            <div className="container">
              <RenderLeaf block={block as LeafBlock} />
            </div>
          </section>
        )
      })}
    </>
  )
}
