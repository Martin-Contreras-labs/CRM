import type { Field, GroupField, TextField } from 'payload'

/** An image that is either uploaded to the media library or referenced by URL (e.g. migrated from HubSpot). */
export const imageField = (name = 'image', label = 'Imagen', required = false): GroupField => ({
  name,
  label,
  type: 'group',
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'media',
          label: 'Desde la biblioteca',
          type: 'upload',
          relationTo: 'media',
          admin: { width: '50%' },
        },
        {
          name: 'url',
          label: 'O desde una URL',
          type: 'text',
          admin: {
            width: '50%',
            description: 'Se usa solo si no se eligió una imagen de la biblioteca.',
          },
          validate: (value: unknown, { siblingData }: { siblingData: Record<string, unknown> }) => {
            if (required && !value && !siblingData?.media) return 'Elige una imagen o escribe su URL.'
            return true
          },
        },
      ],
    },
    { name: 'alt', label: 'Texto alternativo', type: 'text' },
  ],
})

/** A link to an internal page or to any URL. */
export const hrefField = (name = 'href', label = 'Enlace'): TextField => ({
  name,
  label,
  type: 'text',
  admin: {
    description: 'Ruta interna (/adam, /en/contacto, #seccion) o URL completa (https://...).',
  },
})

export const alignField: Field = {
  name: 'align',
  label: 'Alineación',
  type: 'select',
  defaultValue: 'left',
  options: [
    { label: 'Izquierda', value: 'left' },
    { label: 'Centro', value: 'center' },
    { label: 'Derecha', value: 'right' },
  ],
}
