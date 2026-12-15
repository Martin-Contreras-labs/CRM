import type { RelationshipField } from 'payload'

/** Which hosted website a page, post or form belongs to. Required, so nothing is created outside a site. */
export const siteField: RelationshipField = {
  name: 'site',
  label: 'Sitio web',
  type: 'relationship',
  relationTo: 'sites',
  index: true,
  required: true,
  admin: { position: 'sidebar' },
}
