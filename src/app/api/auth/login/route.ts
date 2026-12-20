import { NextResponse } from 'next/server';
import {
  SESSION_COOKIE,
  audit,
  clearFailedLogins,
  createSession,
  ensureAuthReady,
  findUserByIdentifier,
  isAccountLocked,
  isAdminRole,
  recordFailedLogin,
  safeRole,
  verifyUserPassword,
} from '@/lib/auth';
import { hasDb } from '@/lib/db';
import { getClientIp, isSameOrigin, normalizeIdentifier, rateLimit, sanitizeText } from '@/lib/security';
import { ADMIN_ACCOUNT, DEMO_ACCOUNT, hashValue, normalizeAnswer } from '@/lib/accounts';

type LoginPayload = {
  identifier?: string;
  email?: string;
  phone?: string;
  password?: string;
  securityAnswer?: string;
  portal?: 'public' | 'admin';
};

const MAX_ATTEMPTS_PER_IP = 20;
const WINDOW_MS = 10 * 60 * 1000;
const BLOCK_MS = 15 * 60 * 1000;

function parseLoginPayload(body: unknown): LoginPayload | null {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return null;
  const v = body as Record<string, unknown>;
  const out: LoginPayload = {};
  if (v.identifier !== undefined) { if (typeof v.identifier !== 'string') return null; out.identifier = sanitizeText(v.identifier, 160); }
  if (v.email !== undefined) { if (typeof v.email !== 'string') return null; out.email = sanitizeText(v.email, 160); }
  if (v.phone !== undefined) { if (typeof v.phone !== 'string') return null; out.phone = sanitizeText(v.phone, 40); }
  if (v.password !== undefined) { if (typeof v.password !== 'string') return null; out.password = v.password.slice(0, 200); }
  if (v.securityAnswer !== undefined) { if (typeof v.securityAnswer !== 'string') return null; out.securityAnswer = sanitizeText(v.securityAnswer, 160); }
  if (v.portal !== undefined) { if (v.portal !== 'public' && v.portal !== 'admin') return null; out.portal = v.portal; }
  return out;
}

function genericFail(status = 401) {
  return NextResponse.json({ success: false, message: 'Invalid credentials or account unavailable.' }, { status });
}

export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ success: false, message: 'Invalid request origin.' }, { status: 403 });
  }

  const ip = getClientIp(request);
  const ipLimit = rateLimit(`login:ip:${ip}`, MAX_ATTEMPTS_PER_IP, WINDOW_MS, BLOCK_MS);
  if (!ipLimit.ok) {
    return NextResponse.json(
      { success: false, message: 'Too many login attempts. Please wait a few minutes and try again.' },
      { status: 429, headers: { 'Retry-After': String(Math.max(30, Math.ceil((ipLimit.resetAt - Date.now()) / 1000))) } },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ success: false, message: 'Invalid request.' }, { status: 400 });
  }

  const parsed = parseLoginPayload(body);
  if (!parsed) return NextResponse.json({ success: false, message: 'Invalid request.' }, { status: 400 });

  const identifier = normalizeIdentifier(parsed.identifier ?? parsed.email ?? parsed.phone ?? '');
  const password = parsed.password ?? '';
  const securityAnswer = parsed.securityAnswer ?? '';
  const portal = parsed.portal ?? 'public';

  if (identifier.length < 3 || password.length < 1 || password.length > 200) {
    return NextResponse.json({ success: false, message: 'Please check your details.' }, { status: 400 });
  }
  if (securityAnswer.length > 160) {
    return NextResponse.json({ success: false, message: 'Please check your details.' }, { status: 400 });
  }

  const identLimit = rateLimit(`login:id:${identifier}`, 10, WINDOW_MS, BLOCK_MS);
  if (!identLimit.ok) {
    return NextResponse.json(
      { success: false, message: 'Too many login attempts for this account. Please wait before trying again.' },
      { status: 429 },
    );
  }

  // Prefer DB-backed auth when available.
  if (hasDb()) {
    try {
      ensureAuthReady();
      const user = findUserByIdentifier(identifier);
      if (!user) {
        // dummy check to reduce timing signal
        verifyUserPassword({ id: 0, name: '', email: '', phone: null, password_hash: 'scrypt$0000000000000000$00', role: 'user' }, password);
        audit('anonymous', 'login_failed', null, `Failed login for unknown identifier from ${ip}`);
        return genericFail();
      }

      if (isAccountLocked(user)) {
        audit(user.email, 'login_locked', String(user.id), `Locked account login attempt from ${ip}`);
        return NextResponse.json(
          { success: false, message: 'This account is temporarily locked after too many failed attempts. Try again later.' },
          { status: 423 },
        );
      }

      const ok = verifyUserPassword(user, password);
      if (!ok) {
        recordFailedLogin(user.id);
        audit(user.email, 'login_failed', String(user.id), `Bad password from ${ip}`);
        return genericFail();
      }

      const role = safeRole(user.role);
      if (portal === 'admin' && !isAdminRole(role)) {
        audit(user.email, 'login_denied_portal', String(user.id), `Non-admin attempted admin portal from ${ip}`);
        return NextResponse.json({ success: false, message: 'This account cannot access the admin portal.' }, { status: 403 });
      }
      if (portal === 'public' && role === 'admin') {
        return NextResponse.json({ success: false, message: 'Please use the admin portal for this account.' }, { status: 403 });
      }

      // For the built-in demo accounts, also require the security answer as a second factor.
      const demo = [DEMO_ACCOUNT, ADMIN_ACCOUNT].find(
        (a) => a.username.toLowerCase() === identifier || a.phone.toLowerCase() === identifier || a.username.toLowerCase() === (user.email.split('@')[0] || '').toLowerCase(),
      );
      if (demo) {
        const answerHash = await hashValue(normalizeAnswer(securityAnswer));
        if (!securityAnswer || answerHash !== demo.securityAnswerHash) {
          recordFailedLogin(user.id);
          audit(user.email, 'login_failed', String(user.id), `Bad security answer from ${ip}`);
          return NextResponse.json({ success: false, message: 'Your password or security answer is incorrect.' }, { status: 401 });
        }
      }

      clearFailedLogins(user.id);
      const token = createSession(user.id, role, 8, { ip, userAgent: request.headers.get('user-agent') ?? '' });
      audit(user.email, 'login_success', String(user.id), `Login success from ${ip}`);

      const response = NextResponse.json({
        success: true,
        data: {
          user: {
            id: user.id,
            name: user.name,
            username: user.email.split('@')[0],
            phone: user.phone ?? '',
            role,
          },
        },
      });
      response.cookies.set(SESSION_COOKIE, token, {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        maxAge: 8 * 60 * 60,
        secure: process.env.NODE_ENV === 'production',
      });
      return response;
    } catch {
      audit('system', 'login_error', null, 'Login error');
      return NextResponse.json({ success: false, message: 'Unable to sign in right now. Please try again.' }, { status: 500 });
    }
  }

  // Fallback for environments with no DB: only allow built-in demo accounts, still rate-limited.
  const accounts = [DEMO_ACCOUNT, ADMIN_ACCOUNT];
  const user = accounts.find((a) => a.username.toLowerCase() === identifier || a.phone.toLowerCase() === identifier);
  if (!user) return genericFail();
  const [passwordHash, answerHash] = await Promise.all([hashValue(password), hashValue(normalizeAnswer(securityAnswer))]);
  if (passwordHash !== user.passwordHash || answerHash !== user.securityAnswerHash) return genericFail();
  if (portal === 'admin' && user.role !== 'admin') return NextResponse.json({ success: false, message: 'This account cannot access the admin portal.' }, { status: 403 });
  if (portal === 'public' && user.role === 'admin') return NextResponse.json({ success: false, message: 'Please use the admin portal for this account.' }, { status: 403 });

  return NextResponse.json({
    success: true,
    data: { user: { id: user.id, name: user.fullName, username: user.username, phone: user.phone, role: user.role } },
  });
}
