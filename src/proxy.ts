import { NextResponse, type NextRequest } from 'next/server'

import { parsePath } from './utilities/locale'

/** Tells the root layout which language the requested page is in (for <html lang>, menu and footer). */
export function proxy(request: NextRequest) {
  const segments = request.nextUrl.pathname.split('/').filter(Boolean)
  const { locale } = parsePath(segments)
  const headers = new Headers(request.headers)
  headers.set('x-inq-locale', locale)
  return NextResponse.next({ request: { headers } })
}

export const config = {
  matcher: ['/((?!admin|api|_next|next|favicon|media|.*\\..*).*)'],
}
