import type { GlobalConfig } from 'payload'

import { hrefField } from '@/blocks/shared/fields'
import { revalidateFooter } from './hooks/revalidateFooter'

export const Footer: GlobalConfig = {
  slug: 'footer',
  label: 'Pie de página',
  admin: { group: 'Sitio web' },
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'contact',
      label: 'Contacto',
      type: 'array',
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'kind',
              label: 'Tipo',
              type: 'select',
              defaultValue: 'phone',
              admin: { width: '25%' },
              options: [
                { label: 'Teléfono', value: 'phone' },
                { label: 'Correo', value: 'email' },
                { label: 'Dirección', value: 'location' },
              ],
            },
            { name: 'text', label: 'Texto', type: 'text', required: true, admin: { width: '40%' } },
            { ...hrefField(), admin: { width: '35%' } },
          ],
        },
      ],
    },
    {
      name: 'social',
      label: 'Redes sociales',
      type: 'array',
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'platform',
              label: 'Red',
              type: 'select',
              required: true,
              admin: { width: '30%' },
              options: [
                { label: 'LinkedIn', value: 'linkedin' },
                { label: 'Instagram', value: 'instagram' },
                { label: 'YouTube', value: 'youtube' },
                { label: 'Facebook', value: 'facebook' },
                { label: 'X (Twitter)', value: 'x' },
              ],
            },
            { name: 'url', label: 'URL', type: 'text', required: true, admin: { width: '70%' } },
          ],
        },
      ],
    },
    {
      name: 'columns',
      label: 'Columnas de enlaces',
      type: 'array',
      localized: true,
      maxRows: 4,
      admin: { components: { RowLabel: '@/Footer/RowLabel#RowLabel' } },
      fields: [
        { name: 'label', label: 'Título', type: 'text', required: true },
        {
          name: 'links',
          label: 'Enlaces',
          type: 'array',
          fields: [
            {
              type: 'row',
              fields: [
                { name: 'label', label: 'Texto', type: 'text', required: true, admin: { width: '50%' } },
                { ...hrefField(), required: true, admin: { width: '50%' } } as never,
              ],
            },
          ],
        },
      ],
    },
    { name: 'copyright', label: 'Texto de copyright', type: 'text', localized: true },
  ],
  hooks: {
    afterChange: [revalidateFooter],
  },
}
