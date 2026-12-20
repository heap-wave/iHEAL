import { NextResponse } from 'next/server';
import { ADMIN_ACCOUNT, DEMO_ACCOUNT, hashValue, normalizeAnswer } from '@/lib/accounts';
import { createSession, SESSION_COOKIE } from '@/lib/auth';
import { getDb, hasDb } from '@/lib/db';

type LoginPayload = {
  identifier?: string;
  email?: string;
  phone?: string;
  password: string;
  securityAnswer: string;
  portal: 'public' | 'admin';
};

const attempts = new Map<string, { count: number; reset: number }>();

function boundedText(value: unknown, min: number, max: number): string | null {
  return typeof value === 'string' && value.length >= min && value.length <= max ? value : null;
}

function parseLoginPayload(body: unknown): LoginPayload | null {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return null;

  const value = body as Record<string, unknown>;
  const identifier = value.identifier === undefined ? undefined : boundedText(value.identifier, 3, 160);
  const email = value.email === undefined ? undefined : boundedText(value.email, 3, 160);
  const phone = value.phone === undefined ? undefined : boundedText(value.phone, 3, 160);
  const password = boundedText(value.password, 1, 200);
  const securityAnswer = boundedText(value.securityAnswer, 1, 160);
  const portal = value.portal === undefined ? 'public' : value.portal;

  if (identifier === null || email === null || phone === null || password === null || securityAnswer === null) return null;
  if (portal !== 'public' && portal !== 'admin') return null;

  return { identifier, email, phone, password, securityAnswer, portal };
}

function rateLimited(key: string) {
  const now = Date.now();
  const entry = attempts.get(key);
  if (!entry || entry.reset < now) {
    attempts.set(key, { count: 1, reset: now + 10 * 60 * 1000 });
    return false;
  }
  entry.count += 1;
  return entry.count > 20;
}

export async function POST(request: Request) {
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'local';
  if (rateLimited(ip)) {
    return NextResponse.json({ success: false, message: 'Too many attempts. Please wait a few minutes.' }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ success: false, message: 'Invalid request.' }, { status: 400 });
  }

  const parsed = parseLoginPayload(body);
  if (!parsed) {
    return NextResponse.json({ success: false, message: 'Please check your details.' }, { status: 400 });
  }

  const identifier = (parsed.identifier ?? parsed.email ?? parsed.phone ?? '').trim().toLowerCase();
  const accounts = [DEMO_ACCOUNT, ADMIN_ACCOUNT];
  const user = accounts.find(
    (account) => account.username.toLowerCase() === identifier || account.phone.toLowerCase() === identifier,
  );

  if (!user) {
    return NextResponse.json({ success: false, message: 'No account matches that username or phone number.' }, { status: 401 });
  }

  const [passwordHash, answerHash] = await Promise.all([
    hashValue(parsed.password),
    hashValue(normalizeAnswer(parsed.securityAnswer)),
  ]);
  if (passwordHash !== user.passwordHash || answerHash !== user.securityAnswerHash) {
    return NextResponse.json({ success: false, message: 'Your password or security answer is incorrect.' }, { status: 401 });
  }

  if (parsed.portal === 'admin' && user.role !== 'admin') {
    return NextResponse.json({ success: false, message: 'This account cannot access the admin portal.' }, { status: 403 });
  }
  if (parsed.portal === 'public' && user.role === 'admin') {
    return NextResponse.json({ success: false, message: 'Please use the admin portal for this account.' }, { status: 403 });
  }

  const response = NextResponse.json({
    success: true,
    data: {
      user: {
        id: user.id,
        name: user.fullName,
        username: user.username,
        phone: user.phone,
        role: user.role,
      },
    },
  });

  if (hasDb()) {
    try {
      const dbUser = getDb()
        .prepare('SELECT id FROM users WHERE role = ? ORDER BY id LIMIT 1')
        .get(user.role) as { id: number } | undefined;
      const userId = dbUser?.id ?? (user.role === 'admin' ? 1 : 2);
      const token = createSession(userId, user.role);
      response.cookies.set(SESSION_COOKIE, token, {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        maxAge: 8 * 60 * 60,
        secure: process.env.NODE_ENV === 'production',
      });
    } catch {
      // Local-only deployments can still sign in; shared writes report their own status.
    }
  }

  return response;
}
