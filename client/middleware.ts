import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  // For now, just pass through. Client-side auth will handle redirects.
  return NextResponse.next();
}

export const config = {
  matcher: ['/dashboard/:path*', '/formateur/:path*', '/cours/:path*'],
};
