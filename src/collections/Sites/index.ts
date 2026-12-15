import type { CollectionConfig } from 'payload'

import { authenticated } from '../../access/authenticated'
import { isAdmin } from '../../access/isAdmin'
import { LOCALES } from '../../utilities/locale'
import { normalizeDomain } from '../../sites/domains'

/** A website hosted by the platform (inqsol.cl today; adamchile.com, madainqsol.com, notaval.com later). */
export const Sites: CollectionConfig<'sites'> = {
  slug: 'sites',
  labels: { singular: 'Sitio web', plural: 'Sitios web' },
  access: {
    create: isAdmin,
    delete: isAdmin,
    read: () => true,
    update: authenticated,
  },
  admin: {
    group: 'Sitio web',
    useAsTitle: 'name',
    defaultColumns: ['name', 'status', 'updatedAt'],
  },
  fields: [
    { name: 'name', label: 'Nombre', type: 'text', required: true },
    {
      name: 'status',
      label: 'Estado',
      type: 'select',
      required: true,
      defaultValue: 'preparing',
      options: [
        { label: 'En preparación', value: 'preparing' },
        { label: 'Publicado', value: 'live' },
        { label: 'Pausado', value: 'paused' },
      ],
      admin: {
        description:
          'En preparación: se ve solo desde la plataforma. Publicado: el dominio ya apunta aquí.',
      },
    },
    {
      name: 'domains',
      label: 'Dominios',
      type: 'array',
      minRows: 1,
      labels: { singular: 'Dominio', plural: 'Dominios' },
      fields: [
        { name: 'domain', label: 'Dominio', type: 'text', required: true },
        { name: 'primary', label: 'Principal', type: 'checkbox', defaultValue: false },
      ],
      hooks: {
        beforeChange: [
          ({ value }) =>
            Array.isArray(value)
              ? value.map((row) => ({ ...row, domain: normalizeDomain(String(row.domain || '')) }))
              : value,
        ],
      },
    },
    {
      name: 'languages',
      label: 'Idiomas',
      type: 'select',
      hasMany: true,
      defaultValue: ['es'],
      options: LOCALES.map((code) => ({
        value: code,
        label: { es: 'Español', en: 'Inglés', pt: 'Portugués' }[code],
      })),
    },
    {
      name: 'brandColor',
      label: 'Color principal',
      type: 'text',
      defaultValue: '#2cad69',
      admin: { description: 'En formato #rrggbb.' },
    },
    { name: 'logo', label: 'Logo', type: 'upload', relationTo: 'media' },
    { name: 'description', label: 'Descripción interna', type: 'textarea' },
  ],
  timestamps: true,
}
