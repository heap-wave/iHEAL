import { cookies } from 'next/headers';
import { randomBytes } from 'node:crypto';
import { getDb, hasDb } from './db';
import { hashPassword, timingSafeEqualString, verifyPassword } from './security';

export const SESSION_COOKIE = 'iheal_session';

export type SessionUser = {
  id: number;
  name: string;
  email: string;
  role: 'admin' | 'editor' | 'user';
};

type UserRow = {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  password_hash: string;
  role: string;
  failed_attempts?: number;
  locked_until?: string | null;
};

const LOGIN_MAX_ATTEMPTS = 5;
const LOGIN_LOCK_MINUTES = 15;

function nowIso() {
  return new Date().toISOString();
}

function ensureAuthColumns() {
  const db = getDb();
  const userCols = new Set((db.prepare('PRAGMA table_info(users)').all() as { name: string }[]).map((r) => r.name));
  if (!userCols.has('failed_attempts')) db.exec('ALTER TABLE users ADD COLUMN failed_attempts INTEGER NOT NULL DEFAULT 0');
  if (!userCols.has('locked_until')) db.exec('ALTER TABLE users ADD COLUMN locked_until TEXT');
  if (!userCols.has('username')) db.exec('ALTER TABLE users ADD COLUMN username TEXT');
  const sessionCols = new Set((db.prepare('PRAGMA table_info(sessions)').all() as { name: string }[]).map((r) => r.name));
  // We keep existing token column for compatibility; new sessions store token_hash when column exists.
  if (!sessionCols.has('token_hash')) db.exec('ALTER TABLE sessions ADD COLUMN token_hash TEXT');
  if (!sessionCols.has('ip')) db.exec('ALTER TABLE sessions ADD COLUMN ip TEXT');
  if (!sessionCols.has('user_agent')) db.exec('ALTER TABLE sessions ADD COLUMN user_agent TEXT');
  db.exec('CREATE INDEX IF NOT EXISTS idx_sessions_token_hash ON sessions(token_hash)');
  db.exec('CREATE INDEX IF NOT EXISTS idx_sessions_expires_at ON sessions(expires_at)');
  db.exec('CREATE INDEX IF NOT EXISTS idx_users_email ON users(email)');
  db.exec('CREATE INDEX IF NOT EXISTS idx_users_username ON users(username)');
}

let authInit = false;
export function ensureAuthReady() {
  if (!hasDb()) return false;
  if (authInit) return true;
  try {
    ensureAuthColumns();
    seedDefaultUsers();
    authInit = true;
    return true;
  } catch {
    return false;
  }
}

function seedDefaultUsers() {
  const db = getDb();
  const defaults: Array<{ id: number; name: string; email: string; username: string; phone: string; password: string; role: string }> = [
    { id: 1, name: 'iHEAL Administrator', email: 'admin@iheal.sl', username: 'admin', phone: '+23276000100', password: 'Admin@2026', role: 'admin' },
    { id: 2, name: 'Fatmata Kamara', email: 'fatmata@iheal.sl', username: 'fatmata', phone: '+23276111231', password: 'Fatmata@2026', role: 'user' },
    { id: 3, name: 'Content Editor', email: 'editor@iheal.sl', username: 'editor', phone: '', password: 'Editor@2026', role: 'editor' },
  ];
  for (const u of defaults) {
    const existing = db.prepare('SELECT id, password_hash FROM users WHERE id = ?').get(u.id) as { id: number; password_hash: string } | undefined;
    if (!existing) {
      db.prepare(
        'INSERT INTO users (id, name, email, phone, password_hash, role, username, failed_attempts) VALUES (?, ?, ?, ?, ?, ?, ?, 0)',
      ).run(u.id, u.name, u.email, u.phone, hashPassword(u.password), u.role, u.username);
    } else if (!existing.password_hash || existing.password_hash.length < 20) {
      // Upgrade legacy empty/placeholder seed password.
      db.prepare('UPDATE users SET password_hash = ?, username = COALESCE(username, ?), phone = COALESCE(NULLIF(phone, ""), ?) WHERE id = ?')
        .run(hashPassword(u.password), u.username, u.phone, u.id);
    } else {
      db.prepare('UPDATE users SET username = COALESCE(username, ?), phone = COALESCE(NULLIF(phone, ""), ?) WHERE id = ?')
        .run(u.username, u.phone, u.id);
    }
  }
}

export function findUserByIdentifier(identifier: string): UserRow | null {
  ensureAuthReady();
  const db = getDb();
  const ident = identifier.trim().toLowerCase();
  if (!ident) return null;
  const row = db
    .prepare(
      `SELECT id, name, email, phone, password_hash, role, failed_attempts, locked_until
       FROM users WHERE lower(email) = ? OR lower(username) = ? OR phone = ? LIMIT 1`,
    )
    .get(ident, ident, identifier.trim()) as UserRow | undefined;
  return row ?? null;
}

export function isAccountLocked(user: UserRow): boolean {
  if (!user.locked_until) return false;
  const until = new Date(user.locked_until).getTime();
  if (Number.isNaN(until)) return false;
  if (until <= Date.now()) {
    // auto-unlock
    const db = getDb();
    db.prepare('UPDATE users SET locked_until = NULL, failed_attempts = 0 WHERE id = ?').run(user.id);
    return false;
  }
  return true;
}

export function recordFailedLogin(userId: number) {
  ensureAuthReady();
  const db = getDb();
  const row = db.prepare('SELECT failed_attempts FROM users WHERE id = ?').get(userId) as { failed_attempts: number } | undefined;
  const attempts = (row?.failed_attempts ?? 0) + 1;
  if (attempts >= LOGIN_MAX_ATTEMPTS) {
    const lockedUntil = new Date(Date.now() + LOGIN_LOCK_MINUTES * 60 * 1000).toISOString();
    db.prepare('UPDATE users SET failed_attempts = ?, locked_until = ? WHERE id = ?').run(attempts, lockedUntil, userId);
  } else {
    db.prepare('UPDATE users SET failed_attempts = ? WHERE id = ?').run(attempts, userId);
  }
}

export function clearFailedLogins(userId: number) {
  ensureAuthReady();
  const db = getDb();
  db.prepare('UPDATE users SET failed_attempts = 0, locked_until = NULL WHERE id = ?').run(userId);
}

export function verifyUserPassword(user: UserRow, password: string): boolean {
  const stored = user.password_hash || '';
  if (!stored) return false;
  // Support upgraded scrypt hashes; also accept legacy raw sha256 hex only if explicitly prefixed.
  if (stored.startsWith('scrypt$')) return verifyPassword(password, stored);
  // Legacy unsupported format: deny (forces reset/migration).
  return false;
}

export function createPasswordHash(password: string): string {
  return hashPassword(password);
}

export function createSession(userId: number, role: string, hours = 8, meta?: { ip?: string; userAgent?: string }): string {
  ensureAuthReady();
  const token = randomBytes(32).toString('hex');
  const tokenHash = hashTokenHex(token);
  const expires = new Date(Date.now() + hours * 60 * 60 * 1000);
  const db = getDb();
  db.prepare(
    'INSERT INTO sessions (token, token_hash, user_id, role, expires_at, ip, user_agent) VALUES (?, ?, ?, ?, ?, ?, ?)',
  ).run(token, tokenHash, userId, role, expires.toISOString(), meta?.ip ?? null, (meta?.userAgent ?? '').slice(0, 300) || null);
  return token;
}

function hashTokenHex(token: string): string {
  const { createHash } = require('node:crypto') as typeof import('node:crypto');
  return createHash('sha256').update(token).digest('hex');
}

export function destroySession(token: string) {
  ensureAuthReady();
  const db = getDb();
  const tokenHash = hashTokenHex(token);
  db.prepare('DELETE FROM sessions WHERE token = ? OR token_hash = ?').run(token, tokenHash);
}

export function destroyUserSessions(userId: number) {
  ensureAuthReady();
  getDb().prepare('DELETE FROM sessions WHERE user_id = ?').run(userId);
}

export async function getSession(): Promise<SessionUser | null> {
  try {
    if (!hasDb()) return null;
    ensureAuthReady();
    const jar = await cookies();
    const token = jar.get(SESSION_COOKIE)?.value;
    if (!token) return null;
    const tokenHash = hashTokenHex(token);
    const db = getDb();
    const row = db
      .prepare(
        `SELECT u.id, u.name, u.email, u.role, s.expires_at
         FROM sessions s JOIN users u ON u.id = s.user_id
         WHERE s.token = ? OR s.token_hash = ?
         LIMIT 1`,
      )
      .get(token, tokenHash) as
      | { id: number; name: string; email: string; role: string; expires_at: string }
      | undefined;
    if (!row) return null;
    if (new Date(row.expires_at).getTime() < Date.now()) {
      db.prepare('DELETE FROM sessions WHERE token = ? OR token_hash = ?').run(token, tokenHash);
      return null;
    }
    return { id: row.id, name: row.name, email: row.email, role: row.role as SessionUser['role'] };
  } catch {
    return null;
  }
}

export function isAdminRole(role: string | undefined | null) {
  return role === 'admin' || role === 'editor';
}

export function audit(actor: string, action: string, entity: string | null, detail: string) {
  try {
    ensureAuthReady();
    const db = getDb();
    db.prepare(
      'INSERT INTO audit_logs (actor, action, entity, detail) VALUES (?, ?, ?, ?)',
    ).run(actor.slice(0, 160), action.slice(0, 80), entity ? entity.slice(0, 120) : null, detail.slice(0, 1000));
  } catch {
    // never break request on audit failure
  }
}

export function safeRole(role: string | null | undefined): SessionUser['role'] {
  if (role === 'admin' || role === 'editor' || role === 'user') return role;
  return 'user';
}

export function verifySecurityAnswer(plain: string, expectedHash: string): boolean {
  // Constant-time compare for hashes.
  return timingSafeEqualString(plain, expectedHash);
}
