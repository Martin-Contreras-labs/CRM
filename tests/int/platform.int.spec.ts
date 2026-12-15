import { describe, expect, it } from 'vitest'

import { isActive } from '@/platform/nav'
import { displayTitle, previewUrl, primaryDomain, titledLocales } from '@/platform/sites'

const site = {
  domains: [
    { domain: 'www.inqsol.cl' },
    { domain: 'inqsol.cl', primary: true },
    { domain: 'inqsol.localhost' },
  ],
}

describe('plataforma', () => {
  it('elige el dominio principal', () => {
    expect(primaryDomain(site)).toBe('inqsol.cl')
    expect(primaryDomain({ domains: [{ domain: 'a.cl' }] })).toBe('a.cl')
  })

  it('en local abre el sitio en su dominio .localhost, sin depender del DNS real', () => {
    expect(previewUrl(site, 'localhost:3000')).toBe('http://inqsol.localhost:3000')
    expect(previewUrl({ domains: [{ domain: 'adamchile.com' }] }, 'localhost:3000')).toBeNull()
    expect(previewUrl(site, 'crm.inqsol.cl')).toBe('https://inqsol.cl')
  })

  it('lee títulos por idioma', () => {
    expect(titledLocales({ es: 'Contacto', en: 'Contact', pt: null })).toEqual(['es', 'en'])
    expect(displayTitle({ es: null, en: 'Contact' })).toBe('Contact')
  })

  it('marca la sección activa del menú', () => {
    expect(isActive('/', '/')).toBe(true)
    expect(isActive('/contenido/sitios/3', '/')).toBe(false)
    expect(isActive('/contenido/sitios/3', '/contenido/sitios')).toBe(true)
    expect(isActive('/contenido/sitiosx', '/contenido/sitios')).toBe(false)
  })
})

import { submitterOf } from '@/platform/data'

describe('envíos', () => {
  it('muestra quién envió el formulario', () => {
    const s = {
      submissionData: [
        { field: 'email', value: 'ana@empresa.cl' },
        { field: 'firstname', value: 'Ana' },
        { field: 'lastname', value: 'Pérez' },
      ],
    }
    expect(submitterOf(s)).toEqual({ who: 'Ana Pérez', email: 'ana@empresa.cl' })
    expect(submitterOf({ submissionData: [{ field: 'correo', value: 'x@y.cl' }] }).who).toBe('x@y.cl')
    expect(submitterOf({ submissionData: [] }).who).toBe('Sin datos')
  })
})
