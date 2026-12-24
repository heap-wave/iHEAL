import { NextResponse, type NextRequest } from 'next/server';

const SESSION_COOKIE = 'iheal_session';

function csp(isProd: boolean): string {
  // Next.js dev's React Refresh runtime uses eval(); only allow it outside production.
  const devScriptSrc = isProd ? '' : " 'unsafe-eval'";
  return [
    "default-src 'self'",
    "base-uri 'self'",
    "object-src 'none'",
    "frame-ancestors 'none'",
    "form-action 'self'",
    "img-src 'self' data: blob: https:",
    "font-src 'self' data: https://fonts.gstatic.com",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    `script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'${devScriptSrc}`,
    "connect-src 'self' https:",
    "media-src 'self' blob:",
    "worker-src 'self' blob:",
  ].join('; ');
}

function withSecurity(res: NextResponse, isProd: boolean): NextResponse {
  res.headers.set('X-Content-Type-Options', 'nosniff');
  res.headers.set('X-Frame-Options', 'DENY');
  res.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.headers.set('Permissions-Policy', 'camera=(), microphone=(self), geolocation=(self), payment=(), usb=()');
  res.headers.set('Cross-Origin-Opener-Policy', 'same-origin');
  res.headers.set('Cross-Origin-Resource-Policy', 'same-origin');
  res.headers.set('X-DNS-Prefetch-Control', 'off');
  res.headers.set('Content-Security-Policy', csp(isProd));
  if (isProd) {
    res.headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
  }
  return res;
}

function isAllowedOrigin(request: NextRequest): boolean {
  const origin = request.headers.get('origin');
  if (!origin) return true; // same-origin/non-browser requests
  try {
    const o = new URL(origin);
    const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host') ?? '';
    const proto = request.headers.get('x-forwarded-proto') ?? (o.protocol.replace(':', '') || 'https');
    const expected = `${proto}://${host}`;
    if (origin === expected) return true;
    const allowed = (process.env.ALLOWED_ORIGINS || process.env.NEXT_PUBLIC_SITE_URL || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (allowed.includes(origin)) return true;
    if ((o.hostname === 'localhost' || o.hostname === '127.0.0.1') && (host.startsWith('localhost') || host.startsWith('127.0.0.1'))) return true;
    return false;
  } catch {
    return false;
  }
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isProd = process.env.NODE_ENV === 'production';

  if (pathname.startsWith('/api/')) {
    if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(request.method)) {
      if (!isAllowedOrigin(request)) {
        return withSecurity(NextResponse.json({ error: 'Origin not allowed.' }, { status: 403 }), isProd);
      }
    }
    if (request.method === 'OPTIONS') {
      const res = new NextResponse(null, { status: 204 });
      const origin = request.headers.get('origin');
      if (origin && isAllowedOrigin(request)) {
        res.headers.set('Access-Control-Allow-Origin', origin);
        res.headers.set('Vary', 'Origin');
        res.headers.set('Access-Control-Allow-Methods', 'GET,POST,PATCH,DELETE,OPTIONS');
        res.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With');
        res.headers.set('Access-Control-Max-Age', '600');
      }
      return withSecurity(res, isProd);
    }
  }

  // Protect admin pages (except login). API routes enforce their own auth.
  if (pathname.startsWith('/admin') && pathname !== '/admin/login') {
    const token = request.cookies.get(SESSION_COOKIE)?.value;
    if (!token) {
      const url = request.nextUrl.clone();
      url.pathname = '/admin/login';
      url.searchParams.set('next', pathname);
      return withSecurity(NextResponse.redirect(url), isProd);
    }
  }

  const res = NextResponse.next();
  if (pathname.startsWith('/admin')) {
    res.headers.set('X-Robots-Tag', 'noindex, nofollow');
  }
  return withSecurity(res, isProd);
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
