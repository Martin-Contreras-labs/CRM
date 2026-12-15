import type { Metadata } from 'next'
import React from 'react'

import '@fontsource/lato/400.css'
import '@fontsource/lato/700.css'
import '@fontsource/lato/900.css'
import './platform.css'

export const metadata: Metadata = {
  title: { default: 'INQSOL CRM', template: '%s · INQSOL CRM' },
  robots: { index: false, follow: false },
}

export default function PlatformRoot({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  )
}
