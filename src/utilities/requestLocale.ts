import { headers } from 'next/headers'

import { DEFAULT_LOCALE, isLocale, type Locale } from './locale'

export const getRequestLocale = async (): Promise<Locale> => {
  const value = (await headers()).get('x-inq-locale')
  return isLocale(value) ? value : DEFAULT_LOCALE
}
