import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

export type RateLimitResult = { ok: boolean; remaining: number; resetAt: number };

type Bucket = { count: number; resetAt: number; blockedUntil?: number };

const buckets = new Map<string, Bucket>();

export function getClientIp(request: Request): string {
  const xff = request.headers.get('x-forwarded-for');
  if (xff) {
    const first = xff.split(',')[0]?.trim();
    if (first) return first.slice(0, 128);
  }
  const real = request.headers.get('x-real-ip')?.trim();
  if (real) return real.slice(0, 128);
  return 'unknown';
}

export function rateLimit(key: string, limit: number, windowMs: number, blockMs = 0): RateLimitResult {
  const now = Date.now();
  const existing = buckets.get(key);
  if (!existing || existing.resetAt <= now) {
    const entry: Bucket = { count: 1, resetAt: now + windowMs };
    buckets.set(key, entry);
    return { ok: true, remaining: Math.max(0, limit - 1), resetAt: entry.resetAt };
  }
  if (existing.blockedUntil && existing.blockedUntil > now) {
    return { ok: false, remaining: 0, resetAt: existing.blockedUntil };
  }
  existing.count += 1;
  if (existing.count > limit) {
    if (blockMs > 0) existing.blockedUntil = now + blockMs;
    return { ok: false, remaining: 0, resetAt: existing.blockedUntil ?? existing.resetAt };
  }
  return { ok: true, remaining: Math.max(0, limit - existing.count), resetAt: existing.resetAt };
}

export function clearRateLimit(key: string): void {
  buckets.delete(key);
}

export function sanitizeText(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  // Strip control chars (except tab/newline/carriage return) and trim.
  const cleaned = value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim();
  return cleaned.slice(0, maxLength);
}

export function sanitizeOptionalText(value: unknown, maxLength: number): string | null {
  const v = sanitizeText(value, maxLength);
  return v ? v : null;
}

export function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) && value.length <= 254;
}

export function isValidPhone(value: string): boolean {
  return /^[+\d][\d\s-]{6,20}$/.test(value);
}

export function normalizeIdentifier(value: string): string {
  return sanitizeText(value, 160).toLowerCase();
}

export function timingSafeEqualString(a: string, b: string): boolean {
  const aBuf = Buffer.from(a);
  const bBuf = Buffer.from(b);
  if (aBuf.length !== bBuf.length) {
    // Compare against self to keep constant-time shape, then return false.
    timingSafeEqual(aBuf, aBuf);
    return false;
  }
  return timingSafeEqual(aBuf, bBuf);
}

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('hex');
  const derived = scryptSync(password, salt, 64).toString('hex');
  return `scrypt$${salt}$${derived}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  try {
    const [scheme, salt, expected] = stored.split('$');
    if (scheme !== 'scrypt' || !salt || !expected) return false;
    const derived = scryptSync(password, salt, 64);
    const expectedBuf = Buffer.from(expected, 'hex');
    if (derived.length !== expectedBuf.length) return false;
    return timingSafeEqual(derived, expectedBuf);
  } catch {
    return false;
  }
}

export function hashToken(token: string): string {
  // Lightweight hash for session token lookup; token itself is random.
  const { createHash } = require('node:crypto') as typeof import('node:crypto');
  return createHash('sha256').update(token).digest('hex');
}

export function safeOrigin(request: Request): string | null {
  const origin = request.headers.get('origin');
  if (!origin) return null;
  try {
    const url = new URL(origin);
    return url.origin;
  } catch {
    return null;
  }
}

export function isSameOrigin(request: Request): boolean {
  const origin = safeOrigin(request);
  if (!origin) {
    // Non-browser / same-origin server calls may omit Origin; allow when no Origin.
    return true;
  }
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host');
  if (!host) return false;
  const proto = request.headers.get('x-forwarded-proto') ?? 'https';
  try {
    const expected = new URL(`${proto}://${host}`).origin;
    // Allow localhost dev variants.
    if (origin === expected) return true;
    const o = new URL(origin);
    return (o.hostname === 'localhost' || o.hostname === '127.0.0.1') && (host.startsWith('localhost') || host.startsWith('127.0.0.1'));
  } catch {
    return false;
  }
}

export function securityHeaders(): Record<string, string> {
  return {
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(), microphone=(self), geolocation=(self), payment=(), usb=()',
    'Cross-Origin-Opener-Policy': 'same-origin',
    'Cross-Origin-Resource-Policy': 'same-origin',
    'X-DNS-Prefetch-Control': 'off',
    // HSTS is best set at the edge/proxy; include as a safe default.
    'Strict-Transport-Security': 'max-age=31536000; includeSubDomains; preload',
  };
}

export function contentSecurityPolicy(): string {
  // Next.js requires 'unsafe-inline' for style in many setups; keep tight otherwise.
  // Allow local fonts/images and same-origin data. Web workers/blob for Next.
  return [
    "default-src 'self'",
    "base-uri 'self'",
    "object-src 'none'",
    "frame-ancestors 'none'",
    "form-action 'self'",
    "img-src 'self' data: blob: https:",
    "font-src 'self' data:",
    "style-src 'self' 'unsafe-inline'",
    "script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'",
    "connect-src 'self' https:",
    "media-src 'self' blob:",
    "worker-src 'self' blob:",
    "upgrade-insecure-requests",
  ].join('; ');
}
