import { NextRequest, NextResponse } from 'next/server';

import { CURRENT_URL_HEADER, ORIGIN_HEADER } from './config';
import { NODE_ENV } from './config/env';

export default async function proxy(request: NextRequest) {
  const headers = new Headers(request.headers);
  const { pathname } = request.nextUrl;

  // x-forwarded-* can be comma-separated lists; take the first value.
  const hostHeader =
    request.headers.get('x-forwarded-host')?.split(',')[0]?.trim() ??
    request.headers.get('host') ??
    request.nextUrl.host;
  const proto =
    request.headers.get('x-forwarded-proto')?.split(',')[0]?.trim() ??
    (NODE_ENV === 'production' ? 'https' : 'http');
  const fullUrl = `${proto}://${hostHeader}${pathname}${request.nextUrl.search}`;
  const origin = `${proto}://${hostHeader}`;
  headers.set(ORIGIN_HEADER, origin);
  headers.set(CURRENT_URL_HEADER, fullUrl);

  return NextResponse.next({ request: { headers } });
}

// Match only necessary routes (skip static assets, _next, and public files)
export const config = {
  matcher: [
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
  ],
};
