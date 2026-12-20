import { getDb, hasDb } from './db';
import {
  filterContent,
  filterProviders,
  SAMPLE_CONTENT,
  SAMPLE_PROVIDERS,
  type ContentQuery,
  type ProviderQuery,
} from './data';
import type { ContentRow, ProviderRow } from './types';

const SEED_KEY = 'sample_seed_version';
const SEED_VERSION = '3';

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS content (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    module TEXT NOT NULL,
    category TEXT NOT NULL,
    excerpt TEXT NOT NULL,
    body TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'published',
    author TEXT NOT NULL DEFAULT 'iHEAL Editorial',
    reviewer TEXT,
    review_date TEXT,
    next_review_date TEXT,
    read_minutes INTEGER NOT NULL DEFAULT 3,
    icon TEXT,
    tone TEXT,
    views INTEGER NOT NULL DEFAULT 0,
    published_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE TABLE IF NOT EXISTS providers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    description TEXT NOT NULL,
    address TEXT NOT NULL,
    district TEXT NOT NULL DEFAULT 'Bombali',
    community TEXT,
    phone TEXT NOT NULL,
    email TEXT,
    hours TEXT NOT NULL,
    distance_km REAL,
    open_now INTEGER NOT NULL DEFAULT 1,
    lat REAL,
    lng REAL,
    services TEXT NOT NULL,
    languages TEXT NOT NULL DEFAULT 'English, Krio',
    eligibility TEXT,
    referral_procedure TEXT,
    verification_status TEXT NOT NULL DEFAULT 'verified',
    verification_date TEXT,
    verified_by TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    is_online INTEGER NOT NULL DEFAULT 0,
    last_seen TEXT
  )`,
  `CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'user',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE TABLE IF NOT EXISTS sessions (
    token TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL,
    role TEXT NOT NULL,
    expires_at TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE TABLE IF NOT EXISTS audit_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    actor TEXT NOT NULL,
    action TEXT NOT NULL,
    entity TEXT,
    detail TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
];

const SEED_USERS: Array<[number, string, string, string]> = [
  [1, 'iHEAL Administrator', 'admin@iheal.sl', 'admin'],
  [2, 'Fatmata Kamara', 'fatmata@iheal.sl', 'user'],
  [3, 'Content Editor', 'editor@iheal.sl', 'editor'],
];

let initialized = false;

export class PersistenceUnavailableError extends Error {
  constructor() {
    super('Shared persistence is not available in this deployment.');
    this.name = 'PersistenceUnavailableError';
  }
}

function nowIso(): string {
  return new Date().toISOString();
}

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

function ensureColumns(): void {
  const db = getDb();
  const names = new Set(
    (db.prepare('PRAGMA table_info(providers)').all() as { name: string }[]).map((row) => row.name),
  );
  if (!names.has('is_online')) {
    db.exec('ALTER TABLE providers ADD COLUMN is_online INTEGER NOT NULL DEFAULT 0');
  }
  if (!names.has('last_seen')) {
    db.exec('ALTER TABLE providers ADD COLUMN last_seen TEXT');
    db.exec('UPDATE providers SET last_seen = created_at WHERE last_seen IS NULL');
  }
}

function contentValues(row: ContentRow): unknown[] {
  return [
    row.title,
    row.slug,
    row.module,
    row.category,
    row.excerpt,
    row.body,
    row.status,
    row.author,
    row.reviewer,
    row.review_date,
    row.next_review_date,
    row.read_minutes,
    row.icon,
    row.tone,
    row.views,
    row.published_at,
    row.updated_at,
  ];
}

function providerValues(row: ProviderRow): unknown[] {
  return [
    row.name,
    row.category,
    row.description,
    row.address,
    row.district,
    row.community,
    row.phone,
    row.email,
    row.hours,
    row.distance_km,
    row.open_now,
    row.lat,
    row.lng,
    row.services,
    row.languages,
    row.eligibility,
    row.referral_procedure,
    row.verification_status,
    row.verification_date,
    row.verified_by,
    row.created_at,
    row.is_online,
    row.last_seen,
  ];
}

function insertContent(row: ContentRow, explicitId = true): void {
  const db = getDb();
  if (explicitId) {
    db.prepare(
      `INSERT INTO content (
        id, title, slug, module, category, excerpt, body, status, author, reviewer,
        review_date, next_review_date, read_minutes, icon, tone, views, published_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    ).run(row.id, ...contentValues(row));
  } else {
    db.prepare(
      `INSERT INTO content (
        title, slug, module, category, excerpt, body, status, author, reviewer,
        review_date, next_review_date, read_minutes, icon, tone, views, published_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    ).run(...contentValues(row));
  }
}

function insertProvider(row: ProviderRow, explicitId = true): void {
  const db = getDb();
  if (explicitId) {
    db.prepare(
      `INSERT INTO providers (
        id, name, category, description, address, district, community, phone, email, hours,
        distance_km, open_now, lat, lng, services, languages, eligibility, referral_procedure,
        verification_status, verification_date, verified_by, created_at, is_online, last_seen
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    ).run(row.id, ...providerValues(row));
  } else {
    db.prepare(
      `INSERT INTO providers (
        name, category, description, address, district, community, phone, email, hours,
        distance_km, open_now, lat, lng, services, languages, eligibility, referral_procedure,
        verification_status, verification_date, verified_by, created_at, is_online, last_seen
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    ).run(...providerValues(row));
  }
}

function upsertSeedContent(row: ContentRow): void {
  const db = getDb();
  const existing = db.prepare('SELECT id FROM content WHERE slug = ?').get(row.slug) as { id: number } | undefined;
  if (!existing) {
    insertContent(row, false);
    return;
  }
  db.prepare(
    `UPDATE content SET
      title = ?, slug = ?, module = ?, category = ?, excerpt = ?, body = ?, status = ?,
      author = ?, reviewer = ?, review_date = ?, next_review_date = ?, read_minutes = ?,
      icon = ?, tone = ?, views = ?, published_at = ?, updated_at = ?
     WHERE id = ?`,
  ).run(...contentValues(row), existing.id);
}

function upsertSeedProvider(row: ProviderRow): void {
  const db = getDb();
  const existing = (
    db.prepare('SELECT id FROM providers WHERE name = ? AND phone = ?').get(row.name, row.phone) ??
    db.prepare('SELECT id FROM providers WHERE id = ?').get(row.id)
  ) as { id: number } | undefined;
  if (!existing) {
    insertProvider(row, false);
    return;
  }
  db.prepare(
    `UPDATE providers SET
      name = ?, category = ?, description = ?, address = ?, district = ?, community = ?, phone = ?,
      email = ?, hours = ?, distance_km = ?, open_now = ?, lat = ?, lng = ?, services = ?,
      languages = ?, eligibility = ?, referral_procedure = ?, verification_status = ?,
      verification_date = ?, verified_by = ?, created_at = ?, is_online = ?, last_seen = ?
     WHERE id = ?`,
  ).run(...providerValues(row), existing.id);
}

function setSeedVersion(): void {
  getDb()
    .prepare('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value')
    .run(SEED_KEY, SEED_VERSION);
}

function seedUsers(): void {
  const db = getDb();
  for (const [id, name, email, role] of SEED_USERS) {
    db.prepare(
      'INSERT OR IGNORE INTO users (id, name, email, password_hash, role) VALUES (?, ?, ?, ?, ?)',
    ).run(id, name, email, '', role);
  }
}

function seedIfNeeded(): void {
  const db = getDb();
  const marker = db.prepare('SELECT value FROM settings WHERE key = ?').get(SEED_KEY) as { value: string } | undefined;
  if (marker?.value === SEED_VERSION) return;

  if (!marker) {
    db.exec('BEGIN');
    try {
      db.exec('DELETE FROM content');
      db.exec('DELETE FROM providers');
      for (const row of SAMPLE_CONTENT) insertContent(row);
      for (const row of SAMPLE_PROVIDERS) insertProvider(row);
      setSeedVersion();
      db.exec('COMMIT');
    } catch (error) {
      db.exec('ROLLBACK');
      throw error;
    }
    return;
  }

  db.exec('BEGIN');
  try {
    for (const row of SAMPLE_CONTENT) upsertSeedContent(row);
    for (const row of SAMPLE_PROVIDERS) upsertSeedProvider(row);
    setSeedVersion();
    db.exec('COMMIT');
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}

function ready(): boolean {
  if (!hasDb()) return false;
  if (initialized) return true;
  try {
    const db = getDb();
    for (const statement of SCHEMA) db.exec(statement);
    ensureColumns();
    seedUsers();
    seedIfNeeded();
    initialized = true;
    return true;
  } catch {
    return false;
  }
}

function toContentRow(raw: Record<string, unknown>): ContentRow {
  return {
    id: Number(raw.id),
    title: String(raw.title ?? ''),
    slug: String(raw.slug ?? ''),
    module: String(raw.module ?? ''),
    category: String(raw.category ?? ''),
    excerpt: String(raw.excerpt ?? ''),
    body: String(raw.body ?? ''),
    status: String(raw.status ?? 'published'),
    author: String(raw.author ?? 'iHEAL Editorial'),
    reviewer: raw.reviewer == null ? null : String(raw.reviewer),
    review_date: raw.review_date == null ? null : String(raw.review_date),
    next_review_date: raw.next_review_date == null ? null : String(raw.next_review_date),
    read_minutes: Number(raw.read_minutes ?? 3),
    icon: raw.icon == null ? null : String(raw.icon),
    tone: raw.tone == null ? null : String(raw.tone),
    views: Number(raw.views ?? 0),
    published_at: String(raw.published_at ?? nowIso()),
    updated_at: String(raw.updated_at ?? nowIso()),
  };
}

function toProviderRow(raw: Record<string, unknown>): ProviderRow {
  return {
    id: Number(raw.id),
    name: String(raw.name ?? ''),
    category: String(raw.category ?? ''),
    description: String(raw.description ?? ''),
    address: String(raw.address ?? ''),
    district: String(raw.district ?? ''),
    community: raw.community == null ? null : String(raw.community),
    phone: String(raw.phone ?? ''),
    email: raw.email == null ? null : String(raw.email),
    hours: String(raw.hours ?? ''),
    distance_km: raw.distance_km == null ? null : Number(raw.distance_km),
    open_now: Number(raw.open_now ?? 0),
    lat: raw.lat == null ? null : Number(raw.lat),
    lng: raw.lng == null ? null : Number(raw.lng),
    services: String(raw.services ?? ''),
    languages: String(raw.languages ?? ''),
    eligibility: raw.eligibility == null ? null : String(raw.eligibility),
    referral_procedure: raw.referral_procedure == null ? null : String(raw.referral_procedure),
    verification_status: String(raw.verification_status ?? 'verified'),
    verification_date: raw.verification_date == null ? null : String(raw.verification_date),
    verified_by: raw.verified_by == null ? null : String(raw.verified_by),
    is_online: Number(raw.is_online ?? 0),
    last_seen: raw.last_seen == null ? String(raw.created_at ?? '') : String(raw.last_seen),
    created_at: String(raw.created_at ?? nowIso()),
  };
}

function normalizeContent(input: ContentRow): ContentRow {
  const timestamp = nowIso();
  const trimmedReviewer = typeof input.reviewer === 'string' ? input.reviewer.trim() : '';
  return {
    id: Number(input.id) || 0,
    title: String(input.title ?? '').trim(),
    slug: String(input.slug ?? '').trim(),
    module: String(input.module ?? '').trim(),
    category: String(input.category ?? '').trim(),
    excerpt: String(input.excerpt ?? '').trim(),
    body: String(input.body ?? ''),
    status: input.status === 'draft' ? 'draft' : 'published',
    author: String(input.author ?? '').trim() || 'iHEAL Editorial',
    reviewer: trimmedReviewer || null,
    review_date: input.review_date ? String(input.review_date) : null,
    next_review_date: input.next_review_date ? String(input.next_review_date) : null,
    read_minutes: Math.max(1, Number(input.read_minutes) || 3),
    icon: input.icon ? String(input.icon) : null,
    tone: input.tone ? String(input.tone) : null,
    views: Math.max(0, Number(input.views) || 0),
    published_at: input.published_at ? String(input.published_at) : timestamp,
    updated_at: timestamp,
  };
}

function normalizeProvider(input: ProviderRow): ProviderRow {
  const timestamp = nowIso();
  return {
    id: Number(input.id) || 0,
    name: String(input.name ?? '').trim(),
    category: String(input.category ?? '').trim(),
    description: String(input.description ?? '').trim(),
    address: String(input.address ?? '').trim(),
    district: String(input.district ?? '').trim(),
    community: input.community ? String(input.community).trim() : null,
    phone: String(input.phone ?? '').trim(),
    email: input.email ? String(input.email).trim() : null,
    hours: String(input.hours ?? '').trim(),
    distance_km: input.distance_km == null ? null : Number(input.distance_km),
    open_now: input.is_online ? 1 : 0,
    lat: input.lat == null ? null : Number(input.lat),
    lng: input.lng == null ? null : Number(input.lng),
    services: String(input.services ?? '').trim(),
    languages: String(input.languages ?? '').trim() || 'English, Krio',
    eligibility: input.eligibility ? String(input.eligibility).trim() : null,
    referral_procedure: input.referral_procedure ? String(input.referral_procedure).trim() : null,
    verification_status: String(input.verification_status ?? '').trim() || 'verified',
    verification_date: input.verification_date ? String(input.verification_date) : today(),
    verified_by: input.verified_by ? String(input.verified_by) : 'iHEAL admin',
    is_online: input.is_online ? 1 : 0,
    last_seen: timestamp,
    created_at: input.created_at ? String(input.created_at) : timestamp,
  };
}

function requireReady(): void {
  if (!ready()) throw new PersistenceUnavailableError();
}

export function persistenceAvailable(): boolean {
  return ready();
}

export function getContentMerged(options?: ContentQuery): ContentRow[] {
  if (!ready()) return filterContent(SAMPLE_CONTENT, options);
  const db = getDb();
  const rows = db
    .prepare('SELECT * FROM content ORDER BY datetime(published_at) DESC')
    .all() as Record<string, unknown>[];
  const merged = rows.length ? rows.map(toContentRow) : SAMPLE_CONTENT;
  return filterContent(merged, options);
}

export function getContentBySlugMerged(slug: string): ContentRow | null {
  if (!ready()) return SAMPLE_CONTENT.find((item) => item.slug === slug) ?? null;
  const db = getDb();
  const row = db.prepare('SELECT * FROM content WHERE slug = ?').get(slug) as Record<string, unknown> | undefined;
  if (!row) return SAMPLE_CONTENT.find((item) => item.slug === slug) ?? null;
  return toContentRow(row);
}

export function getProvidersMerged(options?: ProviderQuery): ProviderRow[] {
  if (!ready()) return filterProviders(SAMPLE_PROVIDERS, options);
  const db = getDb();
  const rows = db.prepare('SELECT * FROM providers').all() as Record<string, unknown>[];
  const merged = rows.length ? rows.map(toProviderRow) : SAMPLE_PROVIDERS;
  return filterProviders(merged, options);
}

export function getProviderMerged(id: number): ProviderRow | null {
  if (!ready()) return SAMPLE_PROVIDERS.find((item) => item.id === id) ?? null;
  const db = getDb();
  const row = db.prepare('SELECT * FROM providers WHERE id = ?').get(id) as Record<string, unknown> | undefined;
  if (!row) return SAMPLE_PROVIDERS.find((item) => item.id === id) ?? null;
  return toProviderRow(row);
}

export function saveContent(input: ContentRow): ContentRow {
  requireReady();
  const row = normalizeContent(input);
  if (!row.title || !row.slug || !row.module || !row.category || !row.excerpt || !row.body.trim()) {
    throw new Error('Content requires a title, slug, module, category, summary and body.');
  }

  const db = getDb();
  const existing = (
    db.prepare('SELECT id FROM content WHERE slug = ?').get(row.slug) ??
    (row.id ? db.prepare('SELECT id FROM content WHERE id = ?').get(row.id) : undefined)
  ) as { id: number } | undefined;

  if (existing) {
    db.prepare(
      `UPDATE content SET
        title = ?, slug = ?, module = ?, category = ?, excerpt = ?, body = ?, status = ?,
        author = ?, reviewer = ?, review_date = ?, next_review_date = ?, read_minutes = ?,
        icon = ?, tone = ?, views = ?, published_at = ?, updated_at = ?
      WHERE id = ?`,
    ).run(...contentValues(row), existing.id);
  } else {
    const idTaken = row.id ? db.prepare('SELECT id FROM content WHERE id = ?').get(row.id) : undefined;
    insertContent(row, Boolean(row.id) && !idTaken);
  }

  const stored = db.prepare('SELECT * FROM content WHERE slug = ?').get(row.slug) as Record<string, unknown>;
  return toContentRow(stored);
}

export function saveProvider(input: ProviderRow): ProviderRow {
  requireReady();
  const row = normalizeProvider(input);
  if (!row.name || !row.category || !row.description || !row.address || !row.phone || !row.hours || !row.services) {
    throw new Error('A provider requires a name, category, description, address, phone, hours and services.');
  }

  const db = getDb();
  const existing = (
    (row.id ? db.prepare('SELECT id FROM providers WHERE id = ?').get(row.id) : undefined) ??
    db.prepare('SELECT id FROM providers WHERE name = ? AND phone = ?').get(row.name, row.phone)
  ) as { id: number } | undefined;

  if (existing) {
    db.prepare(
      `UPDATE providers SET
        name = ?, category = ?, description = ?, address = ?, district = ?, community = ?, phone = ?,
        email = ?, hours = ?, distance_km = ?, open_now = ?, lat = ?, lng = ?, services = ?,
        languages = ?, eligibility = ?, referral_procedure = ?, verification_status = ?,
        verification_date = ?, verified_by = ?, created_at = ?, is_online = ?, last_seen = ?
      WHERE id = ?`,
    ).run(...providerValues(row), existing.id);
  } else {
    const idTaken = row.id ? db.prepare('SELECT id FROM providers WHERE id = ?').get(row.id) : undefined;
    insertProvider(row, Boolean(row.id) && !idTaken);
  }

  const stored = db
    .prepare('SELECT * FROM providers WHERE name = ? AND phone = ? ORDER BY id DESC LIMIT 1')
    .get(row.name, row.phone) as Record<string, unknown>;
  return toProviderRow(stored);
}
