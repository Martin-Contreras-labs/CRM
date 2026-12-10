import { describe, expect, it } from 'vitest'
import { parsePath, pathFor } from '@/utilities/locale'

describe('parsePath', () => {
  it('maps the root to the Spanish home', () => {
    expect(parsePath([])).toEqual({ locale: 'es', slug: 'home' })
    expect(parsePath(undefined)).toEqual({ locale: 'es', slug: 'home' })
  })
  it('maps a bare locale to that home', () => {
    expect(parsePath(['en'])).toEqual({ locale: 'en', slug: 'home' })
    expect(parsePath(['pt'])).toEqual({ locale: 'pt', slug: 'home' })
  })
  it('keeps Spanish slugs without prefix', () => {
    expect(parsePath(['adam'])).toEqual({ locale: 'es', slug: 'adam' })
    expect(parsePath(['es', 'adam'])).toEqual({ locale: 'es', slug: 'es/adam' })
  })
  it('strips the locale prefix and joins nested slugs', () => {
    expect(parsePath(['en', 'adam'])).toEqual({ locale: 'en', slug: 'adam' })
    expect(parsePath(['en', 'recursos', 'webinar-adam'])).toEqual({
      locale: 'en',
      slug: 'recursos/webinar-adam',
    })
  })
})

describe('pathFor', () => {
  it('builds public paths', () => {
    expect(pathFor('home', 'es')).toBe('/')
    expect(pathFor('home', 'en')).toBe('/en')
    expect(pathFor('adam', 'es')).toBe('/adam')
    expect(pathFor('adam', 'pt')).toBe('/pt/adam')
  })
})
