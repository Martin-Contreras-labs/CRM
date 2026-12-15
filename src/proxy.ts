import { NextResponse, type NextRequest } from 'next/server'

import { isPlatformHost, normalizeDomain } from './sites/domains'
import { parsePath } from './utilities/locale'

/** Internal prefix where the CRM platform screens live (never visible in the browser). */
export const PANEL_PREFIX = '/panel'

/**
 * One app, two kinds of hosts:
 * - the platform host (crm.inqsol.cl, localhost in dev) shows the CRM panel;
 * - every other host is a website hosted by the platform (inqsol.cl, inqsol.localhost in dev).
 */
export function proxy(request: NextRequest) {
  const host = normalizeDomain(request.headers.get('host') || request.nextUrl.hostname)
  const { pathname } = request.nextUrl
  const headers = new Headers(request.headers)
  headers.set('x-inq-host', host)

  if (isPlatformHost(host)) {
    const url = request.nextUrl.clone()
    url.pathname = pathname === '/' ? PANEL_PREFIX : `${PANEL_PREFIX}${pathname}`
    return NextResponse.rewrite(url, { request: { headers } })
  }

  // panel screens are only reachable from the platform host
  if (pathname === PANEL_PREFIX || pathname.startsWith(`${PANEL_PREFIX}/`)) {
    return new NextResponse('Not found', { status: 404 })
  }

  const segments = pathname.split('/').filter(Boolean)
  headers.set('x-inq-locale', parsePath(segments).locale)
  return NextResponse.next({ request: { headers } })
}

export const config = {
  matcher: ['/((?!admin|api|_next|next|favicon|media|.*\\..*).*)'],
}
