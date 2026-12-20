import { getDb, hasDb } from './db';
import ragIndex from './rainbo-ai/data/rag-index.json';
import { SERVICE_PROVIDERS, type ServiceProvider } from './rainbo-ai/providers';
import { RAINBO_KNOWLEDGE_SOURCES, type SourceVerificationStatus } from './rainbo-ai/sources';

export class AiPersistenceUnavailableError extends Error {
  constructor() {
    super('AI persistence is not available in this deployment.');
    this.name = 'AiPersistenceUnavailableError';
  }
}

export type AiVerificationStatus = SourceVerificationStatus;
export type AiKbStatus = 'published' | 'draft';

export type AiSourceRow = {
  id: string;
  title: string;
  url: string | null;
  publisher: string;
  sourceType: string;
  verificationStatus: AiVerificationStatus;
  lastReviewed: string;
  notes: string;
  updatedAt: string;
};

export type AiKbDocumentRow = {
  id: string;
  title: string;
  sourceId: string | null;
  status: AiKbStatus;
  verificationStatus: AiVerificationStatus;
  reviewer: string | null;
  reviewDate: string | null;
  body: string;
  updatedAt: string;
};

export type AiKbChunkRow = {
  id: string;
  docId: string;
  title: string;
  section: string;
  text: string;
  sourceId: string | null;
  verificationStatus: AiVerificationStatus;
  updatedAt: string;
};

export type AiKbDocumentInput = {
  id?: string | null;
  title: string;
  body: string;
  sourceId?: string | null;
  status?: AiKbStatus | string | null;
  verificationStatus?: AiVerificationStatus | string | null;
  reviewer?: string | null;
  reviewDate?: string | null;
};

type CountRow = { count: number };

type SourceDbRow = {
  id: string;
  title: string;
  url: string | null;
  publisher: string;
  source_type: string;
  verification_status: string;
  last_reviewed: string;
  notes: string;
  updated_at: string;
};

type DocumentDbRow = {
  id: string;
  title: string;
  source_id: string | null;
  status: string;
  verification_status: string;
  reviewer: string | null;
  review_date: string | null;
  body: string;
  updated_at: string;
};

type ChunkDbRow = {
  id: string;
  doc_id: string;
  title: string;
  section: string;
  text: string;
  source_id: string | null;
  verification_status: string;
  updated_at: string;
};

type ProviderDbRow = {
  id: string;
  payload: string;
  verification_status: string;
  updated_at: string;
};

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS ai_sources (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    url TEXT,
    publisher TEXT NOT NULL,
    source_type TEXT NOT NULL,
    verification_status TEXT NOT NULL,
    last_reviewed TEXT NOT NULL,
    notes TEXT NOT NULL,
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE TABLE IF NOT EXISTS ai_kb_documents (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    source_id TEXT,
    status TEXT NOT NULL DEFAULT 'draft',
    verification_status TEXT NOT NULL DEFAULT 'needs_review',
    reviewer TEXT,
    review_date TEXT,
    body TEXT NOT NULL,
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE TABLE IF NOT EXISTS ai_kb_chunks (
    id TEXT PRIMARY KEY,
    doc_id TEXT NOT NULL,
    title TEXT NOT NULL,
    section TEXT NOT NULL,
    text TEXT NOT NULL,
    source_id TEXT,
    verification_status TEXT NOT NULL DEFAULT 'needs_review',
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE TABLE IF NOT EXISTS ai_referrals (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    reference TEXT NOT NULL UNIQUE,
    consent INTEGER NOT NULL,
    district TEXT,
    service TEXT NOT NULL,
    preferred_contact TEXT,
    contact_value TEXT,
    provider_name TEXT,
    status TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE TABLE IF NOT EXISTS ai_feedback (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    rating INTEGER,
    helpful INTEGER,
    comment TEXT,
    assistant_id TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE TABLE IF NOT EXISTS ai_providers (
    id TEXT PRIMARY KEY,
    payload TEXT NOT NULL,
    verification_status TEXT NOT NULL,
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
];

let initialized = false;

function nowIso(): string {
  return new Date().toISOString();
}

function asVerification(value: string | null | undefined): AiVerificationStatus {
  return value === 'verified' || value === 'unverified' || value === 'needs_review' ? value : 'needs_review';
}

function asStatus(value: string | null | undefined): AiKbStatus {
  return value === 'published' ? 'published' : 'draft';
}

function sourceIdForDoc(docId: string): string | null {
  if (docId.includes('med') || docId.includes('psy')) return 'src-rainbo-kb-med';
  if (docId.includes('legal')) return 'src-rainbo-kb-legal';
  if (docId.includes('directory') || docId.includes('referral')) return 'src-rainbo-kb-directory';
  if (docId.includes('safety') || docId.includes('prompt')) return 'src-rainbo-safety';
  return 'src-rainbo-kb-org';
}

function verificationForDoc(docId: string): AiVerificationStatus {
  const source = RAINBO_KNOWLEDGE_SOURCES.find((item) => item.id === sourceIdForDoc(docId));
  return asVerification(source?.verificationStatus);
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 80) || 'ai-knowledge-document';
}

function seed(): void {
  const db = getDb();
  const sourceCount = (db.prepare('SELECT COUNT(*) AS count FROM ai_sources').get() as CountRow).count;
  if (sourceCount === 0) {
    const insert = db.prepare(
      `INSERT INTO ai_sources (id, title, url, publisher, source_type, verification_status, last_reviewed, notes, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    );
    for (const source of RAINBO_KNOWLEDGE_SOURCES) {
      insert.run(
        source.id,
        source.title,
        source.url,
        source.publisher,
        source.sourceType,
        source.verificationStatus,
        source.lastReviewed,
        source.notes,
        source.lastReviewed,
      );
    }
  }

  const docCount = (db.prepare('SELECT COUNT(*) AS count FROM ai_kb_documents').get() as CountRow).count;
  if (docCount === 0) {
    const insertDoc = db.prepare(
      `INSERT INTO ai_kb_documents (id, title, source_id, status, verification_status, reviewer, review_date, body, updated_at)
       VALUES (?, ?, ?, ?, ?, NULL, NULL, ?, ?)`,
    );
    const documents = (ragIndex as any).documents || [];
    for (const doc of documents as Array<{ id: string; title: string; path: string }>) {
      insertDoc.run(doc.id, doc.title, sourceIdForDoc(doc.id), 'published', verificationForDoc(doc.id), `Source document: ${doc.path}`, nowIso());
    }
  }

  const chunkCount = (db.prepare('SELECT COUNT(*) AS count FROM ai_kb_chunks').get() as CountRow).count;
  if (chunkCount === 0) {
    const insertChunk = db.prepare(
      `INSERT INTO ai_kb_chunks (id, doc_id, title, section, text, source_id, verification_status, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    );
    const chunks = (ragIndex as any).chunks || [];
    for (const chunk of chunks as Array<{ chunk_id: string; doc_id: string; title: string; section: string; text: string; metadata?: { district?: string } }>) {
      insertChunk.run(
        chunk.chunk_id,
        chunk.doc_id,
        chunk.title,
        chunk.section,
        chunk.text,
        sourceIdForDoc(chunk.doc_id),
        verificationForDoc(chunk.doc_id),
        nowIso(),
      );
    }
  }

  const providerCount = (db.prepare('SELECT COUNT(*) AS count FROM ai_providers').get() as CountRow).count;
  if (providerCount === 0) {
    const insertProvider = db.prepare(
      `INSERT INTO ai_providers (id, payload, verification_status, updated_at) VALUES (?, ?, ?, ?)`,
    );
    for (const provider of SERVICE_PROVIDERS) {
      insertProvider.run(provider.id, JSON.stringify(provider), provider.verificationStatus, provider.lastUpdated);
    }
  }
}

function dbOrThrow() {
  if (!hasDb()) throw new AiPersistenceUnavailableError();
  const db = getDb();
  for (const statement of SCHEMA) db.exec(statement);
  if (!initialized) {
    seed();
    initialized = true;
  }
  return db;
}

function toSource(row: SourceDbRow): AiSourceRow {
  return {
    id: row.id,
    title: row.title,
    url: row.url,
    publisher: row.publisher,
    sourceType: row.source_type,
    verificationStatus: asVerification(row.verification_status),
    lastReviewed: row.last_reviewed,
    notes: row.notes,
    updatedAt: row.updated_at,
  };
}

function toDocument(row: DocumentDbRow): AiKbDocumentRow {
  return {
    id: row.id,
    title: row.title,
    sourceId: row.source_id,
    status: asStatus(row.status),
    verificationStatus: asVerification(row.verification_status),
    reviewer: row.reviewer,
    reviewDate: row.review_date,
    body: row.body,
    updatedAt: row.updated_at,
  };
}

function toChunk(row: ChunkDbRow): AiKbChunkRow {
  return {
    id: row.id,
    docId: row.doc_id,
    title: row.title,
    section: row.section,
    text: row.text,
    sourceId: row.source_id,
    verificationStatus: asVerification(row.verification_status),
    updatedAt: row.updated_at,
  };
}

export function listAiSources(): AiSourceRow[] {
  const db = dbOrThrow();
  const rows = db.prepare('SELECT * FROM ai_sources ORDER BY id').all() as SourceDbRow[];
  return rows.map(toSource);
}

export function listAiKbDocuments(): AiKbDocumentRow[] {
  const db = dbOrThrow();
  const rows = db.prepare('SELECT * FROM ai_kb_documents ORDER BY id').all() as DocumentDbRow[];
  return rows.map(toDocument);
}

export function listAiKbChunks(): AiKbChunkRow[] {
  const db = dbOrThrow();
  const rows = db.prepare('SELECT * FROM ai_kb_chunks ORDER BY id').all() as ChunkDbRow[];
  return rows.map(toChunk);
}

export function listVerifiedAiChunks(): AiKbChunkRow[] {
  const db = dbOrThrow();
  const rows = db.prepare(
    `SELECT * FROM ai_kb_chunks WHERE verification_status = 'verified' ORDER BY id`,
  ).all() as ChunkDbRow[];
  return rows.map(toChunk);
}

export function saveAiKbDocument(input: AiKbDocumentInput): AiKbDocumentRow {
  const db = dbOrThrow();
  const title = String(input.title ?? '').trim();
  const body = String(input.body ?? '').trim();
  if (!title || !body) throw new Error('Title and body are required.');

  const id = slugify(String(input.id ?? '').trim() || title);
  const sourceId = input.sourceId ? String(input.sourceId) : null;
  const status = asStatus(input.status);
  const verificationStatus = asVerification(input.verificationStatus);
  const reviewer = input.reviewer ? String(input.reviewer).trim().slice(0, 120) : null;
  const reviewDate = input.reviewDate ? String(input.reviewDate).slice(0, 20) : null;
  const timestamp = nowIso();

  const existing = db.prepare('SELECT id FROM ai_kb_documents WHERE id = ?').get(id);
  if (existing) {
    db.prepare(
      `UPDATE ai_kb_documents
       SET title = ?, source_id = ?, status = ?, verification_status = ?, reviewer = ?, review_date = ?, body = ?, updated_at = ?
       WHERE id = ?`,
    ).run(title, sourceId, status, verificationStatus, reviewer, reviewDate, body, timestamp, id);
  } else {
    db.prepare(
      `INSERT INTO ai_kb_documents (id, title, source_id, status, verification_status, reviewer, review_date, body, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    ).run(id, title, sourceId, status, verificationStatus, reviewer, reviewDate, body, timestamp);
  }

  const chunkId = `${id}-admin`;
  db.prepare('DELETE FROM ai_kb_chunks WHERE id = ?').run(chunkId);
  db.prepare(
    `INSERT INTO ai_kb_chunks (id, doc_id, title, section, text, source_id, verification_status, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(chunkId, id, title, 'Knowledge document', body, sourceId, verificationStatus, timestamp);

  return listAiKbDocuments().find((doc) => doc.id === id)!;
}

export function setAiKbDocumentVerification(
  id: string,
  verificationStatus: AiVerificationStatus,
  reviewer: string | null,
  reviewDate: string | null,
): AiKbDocumentRow {
  const db = dbOrThrow();
  const timestamp = nowIso();
  const result = db.prepare(
    `UPDATE ai_kb_documents
     SET verification_status = ?, reviewer = ?, review_date = ?, updated_at = ?
     WHERE id = ?`,
  ).run(verificationStatus, reviewer, reviewDate, timestamp, id) as { changes?: number };
  if (!result.changes) throw new Error('Knowledge document not found.');
  db.prepare(
    `UPDATE ai_kb_chunks SET verification_status = ?, updated_at = ? WHERE doc_id = ?`,
  ).run(verificationStatus, timestamp, id);
  return listAiKbDocuments().find((doc) => doc.id === id)!;
}

export function deleteAiKbDocument(id: string): boolean {
  const db = dbOrThrow();
  db.prepare('DELETE FROM ai_kb_chunks WHERE doc_id = ?').run(id);
  const result = db.prepare('DELETE FROM ai_kb_documents WHERE id = ?').run(id) as { changes?: number };
  return (result.changes ?? 0) > 0;
}

export function createAiReferral(input: {
  reference: string;
  consent: boolean;
  district: string | null;
  service: string;
  preferredContact: string;
  contactValue: string;
  providerName: string | null;
}): boolean {
  const db = dbOrThrow();
  db.prepare(
    `INSERT INTO ai_referrals (reference, consent, district, service, preferred_contact, contact_value, provider_name, status, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(
    input.reference,
    input.consent ? 1 : 0,
    input.district,
    input.service,
    input.preferredContact,
    input.contactValue,
    input.providerName,
    'pending',
    nowIso(),
  );
  return true;
}

export function createAiFeedback(input: {
  rating: number | null;
  helpful: boolean | null;
  comment: string | null;
  assistantId: string | null;
}): boolean {
  const db = dbOrThrow();
  db.prepare(
    `INSERT INTO ai_feedback (rating, helpful, comment, assistant_id, created_at) VALUES (?, ?, ?, ?, ?)`,
  ).run(input.rating, input.helpful === null ? null : input.helpful ? 1 : 0, input.comment, input.assistantId, nowIso());
  return true;
}

export function listAiProviders(filters: { district?: string | null; category?: string | null } = {}): ServiceProvider[] {
  const db = dbOrThrow();
  const rows = db.prepare('SELECT * FROM ai_providers ORDER BY id').all() as ProviderDbRow[];
  return rows
    .map((row) => JSON.parse(row.payload) as ServiceProvider)
    .filter((provider) => !filters.district || provider.district === filters.district)
    .filter((provider) => !filters.category || provider.category === filters.category);
}
