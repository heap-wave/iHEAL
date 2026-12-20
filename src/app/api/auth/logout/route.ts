import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { SESSION_COOKIE, destroySession } from '@/lib/auth';
import { getClientIp, isSameOrigin, rateLimit } from '@/lib/security';

function clearSessionCookie(response: NextResponse) {
  response.cookies.set(SESSION_COOKIE, '', {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
    secure: process.env.NODE_ENV === 'production',
  });
}

async function doLogout(request: Request) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ success: false, message: 'Invalid request origin.' }, { status: 403 });
  }
  const ip = getClientIp(request);
  const limit = rateLimit(`logout:${ip}`, 60, 10 * 60 * 1000, 5 * 60 * 1000);
  if (!limit.ok) {
    return NextResponse.json({ success: false, message: 'Too many requests.' }, { status: 429 });
  }

  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) {
    try { destroySession(token); } catch { /* ignore */ }
  }
  const res = NextResponse.json({ success: true });
  clearSessionCookie(res);
  try { jar.delete(SESSION_COOKIE); } catch { /* ignore */ }
  return res;
}

export async function POST(request: Request) {
  return doLogout(request);
}

// Kept for compatibility; does not leak session details.
export async function GET(request: Request) {
  return doLogout(request);
}
