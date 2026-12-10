import type { Block } from 'payload'
import {
  FixedToolbarFeature,
  HeadingFeature,
  InlineToolbarFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical'

import { FormBlock } from '../Form/config'
import { alignField, hrefField, imageField } from '../shared/fields'

export const richEditor = lexicalEditor({
  features: ({ rootFeatures }) => [
    ...rootFeatures,
    HeadingFeature({ enabledHeadingSizes: ['h1', 'h2', 'h3', 'h4'] }),
    FixedToolbarFeature(),
    InlineToolbarFeature(),
  ],
})

export const RichTextBlock: Block = {
  slug: 'richText',
  interfaceName: 'RichTextBlock',
  labels: { singular: 'Texto', plural: 'Textos' },
  fields: [
    { name: 'content', label: 'Contenido', type: 'richText', editor: richEditor },
    alignField,
  ],
}

export const HtmlBlock: Block = {
  slug: 'html',
  interfaceName: 'HtmlBlock',
  labels: { singular: 'HTML', plural: 'HTML' },
  fields: [
    {
      name: 'code',
      label: 'Código HTML',
      type: 'code',
      admin: {
        language: 'html',
        description:
          'Para contenido con diseño propio (por ejemplo, lo migrado desde HubSpot). Para texto simple usa el bloque Texto.',
      },
    },
  ],
}

export const ImageBlock: Block = {
  slug: 'image',
  interfaceName: 'ImageBlock',
  labels: { singular: 'Imagen', plural: 'Imágenes' },
  fields: [
    imageField('image', 'Imagen', true),
    { name: 'caption', label: 'Pie de imagen', type: 'text' },
    hrefField('href', 'Enlace al hacer clic'),
    alignField,
    { name: 'maxWidth', label: 'Ancho máximo (px)', type: 'number' },
    { name: 'rounded', label: 'Esquinas redondeadas', type: 'checkbox', defaultValue: true },
  ],
}

export const VideoBlock: Block = {
  slug: 'video',
  interfaceName: 'VideoBlock',
  labels: { singular: 'Video', plural: 'Videos' },
  fields: [
    {
      name: 'url',
      label: 'URL del video',
      type: 'text',
      required: true,
      admin: { description: 'YouTube, Vimeo o un archivo .mp4' },
    },
    { name: 'title', label: 'Título', type: 'text' },
    { name: 'description', label: 'Descripción', type: 'textarea' },
    imageField('poster', 'Imagen de portada'),
    {
      name: 'display',
      label: 'Cómo se muestra',
      type: 'select',
      defaultValue: 'inline',
      options: [
        { label: 'Reproductor en la página', value: 'inline' },
        { label: 'Portada que abre el video', value: 'popup' },
      ],
    },
  ],
}

export const ButtonBlock: Block = {
  slug: 'button',
  interfaceName: 'ButtonBlock',
  labels: { singular: 'Botón', plural: 'Botones' },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'label', label: 'Texto', type: 'text', required: true, admin: { width: '50%' } },
        { ...hrefField(), required: true, admin: { width: '50%' } } as never,
      ],
    },
    {
      name: 'style',
      label: 'Estilo',
      type: 'select',
      defaultValue: 'primary',
      options: [
        { label: 'Verde', value: 'primary' },
        { label: 'Borde', value: 'outline' },
        { label: 'Enlace', value: 'link' },
      ],
    },
    { name: 'newTab', label: 'Abrir en otra pestaña', type: 'checkbox' },
    alignField,
  ],
}

export const StatsBlock: Block = {
  slug: 'stats',
  interfaceName: 'StatsBlock',
  labels: { singular: 'Cifras', plural: 'Cifras' },
  fields: [
    {
      name: 'items',
      label: 'Cifras',
      type: 'array',
      minRows: 1,
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'prefix', label: 'Antes', type: 'text', admin: { width: '20%' } },
            { name: 'value', label: 'Valor', type: 'text', required: true, admin: { width: '30%' } },
            { name: 'suffix', label: 'Después', type: 'text', admin: { width: '20%' } },
          ],
        },
        { name: 'label', label: 'Descripción', type: 'text' },
      ],
    },
  ],
}

export const LogoGridBlock: Block = {
  slug: 'logoGrid',
  interfaceName: 'LogoGridBlock',
  labels: { singular: 'Logos', plural: 'Logos' },
  fields: [
    { name: 'title', label: 'Título', type: 'text' },
    {
      name: 'logos',
      label: 'Logos',
      type: 'array',
      fields: [imageField('image', 'Logo', true), hrefField('href', 'Enlace')],
    },
  ],
}

export const TestimonialsBlock: Block = {
  slug: 'testimonials',
  interfaceName: 'TestimonialsBlock',
  labels: { singular: 'Testimonios', plural: 'Testimonios' },
  fields: [
    { name: 'title', label: 'Título', type: 'text' },
    {
      name: 'items',
      label: 'Testimonios',
      type: 'array',
      fields: [
        { name: 'quote', label: 'Cita', type: 'textarea', required: true },
        { name: 'author', label: 'Nombre', type: 'text' },
        { name: 'role', label: 'Cargo y empresa', type: 'text' },
        imageField('photo', 'Foto'),
      ],
    },
  ],
}

export const FaqBlock: Block = {
  slug: 'faq',
  interfaceName: 'FaqBlock',
  labels: { singular: 'Preguntas frecuentes', plural: 'Preguntas frecuentes' },
  fields: [
    { name: 'title', label: 'Título', type: 'text' },
    {
      name: 'items',
      label: 'Preguntas',
      type: 'array',
      fields: [
        { name: 'question', label: 'Pregunta', type: 'text', required: true },
        { name: 'answer', label: 'Respuesta', type: 'textarea', required: true },
      ],
    },
  ],
}

export const CardsBlock: Block = {
  slug: 'cards',
  interfaceName: 'CardsBlock',
  labels: { singular: 'Tarjetas', plural: 'Tarjetas' },
  fields: [
    {
      name: 'items',
      label: 'Tarjetas',
      type: 'array',
      fields: [
        imageField('image', 'Imagen'),
        { name: 'title', label: 'Título', type: 'text', required: true },
        { name: 'text', label: 'Texto', type: 'textarea' },
        hrefField('href', 'Enlace'),
        { name: 'linkLabel', label: 'Texto del enlace', type: 'text' },
      ],
    },
  ],
}

export const HeroBlock: Block = {
  slug: 'hero',
  interfaceName: 'HeroBlock',
  labels: { singular: 'Portada', plural: 'Portadas' },
  fields: [
    { name: 'eyebrow', label: 'Antetítulo', type: 'text' },
    { name: 'title', label: 'Título', type: 'text', required: true },
    { name: 'text', label: 'Texto', type: 'textarea' },
    imageField('background', 'Imagen de fondo'),
    imageField('image', 'Imagen al costado'),
    {
      name: 'buttons',
      label: 'Botones',
      type: 'array',
      maxRows: 2,
      fields: [
        { name: 'label', label: 'Texto', type: 'text', required: true },
        { ...hrefField(), required: true } as never,
      ],
    },
    {
      name: 'tone',
      label: 'Colores',
      type: 'select',
      defaultValue: 'dark',
      options: [
        { label: 'Texto claro sobre fondo oscuro', value: 'dark' },
        { label: 'Texto oscuro sobre fondo claro', value: 'light' },
      ],
    },
  ],
}

/** Blocks that can go inside a column. */
export const leafBlocks: Block[] = [
  RichTextBlock,
  HtmlBlock,
  ImageBlock,
  VideoBlock,
  ButtonBlock,
  StatsBlock,
  LogoGridBlock,
  TestimonialsBlock,
  FaqBlock,
  CardsBlock,
  FormBlock,
]

export const SectionBlock: Block = {
  slug: 'section',
  interfaceName: 'SectionBlock',
  labels: { singular: 'Sección', plural: 'Secciones' },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'background',
          label: 'Fondo',
          type: 'select',
          defaultValue: 'white',
          admin: { width: '33%' },
          options: [
            { label: 'Blanco', value: 'white' },
            { label: 'Gris claro', value: 'light' },
            { label: 'Oscuro', value: 'dark' },
            { label: 'Verde INQSOL', value: 'brand' },
          ],
        },
        {
          name: 'width',
          label: 'Ancho',
          type: 'select',
          defaultValue: 'normal',
          admin: { width: '33%' },
          options: [
            { label: 'Normal', value: 'normal' },
            { label: 'Angosto', value: 'narrow' },
            { label: 'Completo', value: 'full' },
          ],
        },
        {
          name: 'anchor',
          label: 'Ancla (#)',
          type: 'text',
          admin: { width: '33%', description: 'Para enlazar a esta sección: /pagina#ancla' },
        },
      ],
    },
    {
      name: 'columns',
      label: 'Columnas',
      type: 'array',
      minRows: 1,
      admin: { initCollapsed: false },
      fields: [
        {
          name: 'width',
          label: 'Ancho (de 12)',
          type: 'number',
          min: 1,
          max: 12,
          defaultValue: 12,
          required: true,
        },
        {
          name: 'blocks',
          label: 'Contenido',
          type: 'blocks',
          blocks: leafBlocks,
          admin: { initCollapsed: true },
        },
      ],
    },
  ],
}

/** Blocks available at the top level of a page. */
export const pageBlocks: Block[] = [HeroBlock, SectionBlock, ...leafBlocks]
