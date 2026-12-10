import type { GlobalConfig } from 'payload'

import { hrefField, imageField } from '@/blocks/shared/fields'
import { revalidateHeader } from './hooks/revalidateHeader'

export const Header: GlobalConfig = {
  slug: 'header',
  label: 'Encabezado y menú',
  admin: { group: 'Sitio web' },
  access: {
    read: () => true,
  },
  fields: [
    imageField('logo', 'Logo'),
    {
      name: 'navItems',
      label: 'Menú',
      type: 'array',
      localized: true,
      admin: {
        initCollapsed: true,
        description: 'Cada idioma tiene su propio menú. Cambia de idioma arriba a la derecha.',
        components: { RowLabel: '@/Header/RowLabel#RowLabel' },
      },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'label', label: 'Texto', type: 'text', required: true, admin: { width: '50%' } },
            { ...hrefField(), admin: { width: '50%', description: 'Déjalo vacío si solo abre un submenú.' } },
          ],
        },
        { name: 'newTab', label: 'Abrir en otra pestaña', type: 'checkbox' },
        {
          name: 'children',
          label: 'Submenú',
          type: 'array',
          fields: [
            {
              type: 'row',
              fields: [
                { name: 'label', label: 'Texto', type: 'text', required: true, admin: { width: '50%' } },
                { ...hrefField(), required: true, admin: { width: '50%' } } as never,
              ],
            },
            { name: 'newTab', label: 'Abrir en otra pestaña', type: 'checkbox' },
          ],
        },
      ],
    },
    {
      name: 'cta',
      label: 'Botón destacado',
      type: 'group',
      localized: true,
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'label', label: 'Texto', type: 'text', admin: { width: '50%' } },
            { ...hrefField(), admin: { width: '50%' } },
          ],
        },
      ],
    },
  ],
  hooks: {
    afterChange: [revalidateHeader],
  },
}
