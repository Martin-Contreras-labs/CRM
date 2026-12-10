import React from 'react'

import { getCachedGlobal } from '@/utilities/getGlobals'
import { getRequestLocale } from '@/utilities/requestLocale'
import { resolveImage } from '@/blocks/shared/resolve'
import { HeaderClient } from './Component.client'

export async function Header() {
  const locale = await getRequestLocale()
  const data = await getCachedGlobal('header', 1, locale)()
  return <HeaderClient data={data} locale={locale} logo={resolveImage(data?.logo)} />
}
