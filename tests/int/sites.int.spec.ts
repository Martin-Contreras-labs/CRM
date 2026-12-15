import { describe, expect, it } from 'vitest'
import { NextRequest } from 'next/server'

import { isPlatformHost, normalizeDomain, platformHosts } from '@/sites/domains'
import { proxy } from '@/proxy'

const req = (url: string, host: string) => new NextRequest(url, { headers: { host } })

describe('dominios', () => {
  it('normaliza dominios escritos de cualquier forma', () => {
    expect(normalizeDomain('https://WWW.Inqsol.cl:443/contacto?x=1')).toBe('www.inqsol.cl')
    expect(normalizeDomain(' inqsol.localhost:3000 ')).toBe('inqsol.localhost')
  })

  it('reconoce el dominio de la plataforma', () => {
    const hosts = platformHosts('crm.inqsol.cl, localhost')
    expect(isPlatformHost('CRM.inqsol.cl:443', hosts)).toBe(true)
    expect(isPlatformHost('localhost:3000', hosts)).toBe(true)
    expect(isPlatformHost('inqsol.cl', hosts)).toBe(false)
  })
})

describe('proxy por dominio', () => {
  it('en el dominio de la plataforma muestra el panel', () => {
    const res = proxy(req('http://localhost:3000/contenido/sitios', 'localhost:3000'))
    expect(res.headers.get('x-middleware-rewrite')).toBe('http://localhost:3000/panel/contenido/sitios')
    expect(proxy(req('http://localhost:3000/', 'localhost:3000')).headers.get('x-middleware-rewrite')).toBe(
      'http://localhost:3000/panel',
    )
  })

  it('en el dominio de un sitio muestra el sitio y esconde el panel', () => {
    const site = proxy(req('http://inqsol.localhost:3000/en/contact', 'inqsol.localhost:3000'))
    expect(site.headers.get('x-middleware-rewrite')).toBeNull()
    expect(site.headers.get('x-middleware-request-x-inq-host')).toBe('inqsol.localhost')
    expect(site.headers.get('x-middleware-request-x-inq-locale')).toBe('en')
    expect(proxy(req('http://inqsol.localhost:3000/panel', 'inqsol.localhost:3000')).status).toBe(404)
  })
})
