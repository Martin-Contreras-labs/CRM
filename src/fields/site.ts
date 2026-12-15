import type { RelationshipField } from 'payload'

/** Which hosted website a page, post or form belongs to. */
export const siteField: RelationshipField = {
  name: 'site',
  label: 'Sitio web',
  type: 'relationship',
  relationTo: 'sites',
  index: true,
  admin: { position: 'sidebar' },
}
