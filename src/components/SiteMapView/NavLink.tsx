import Link from 'next/link'
import React from 'react'

/** Link to the site map, shown under the collections in the admin sidebar. */
export const SiteMapNavLink: React.FC = () => (
  <Link href="/admin/mapa-del-sitio" style={{ display: 'block', padding: '0.5rem 0', fontWeight: 600 }}>
    Mapa del sitio
  </Link>
)
