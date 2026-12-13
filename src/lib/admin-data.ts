import type { ContentRow, ProviderRow } from '@/lib/types';
import { getContent, getProviders } from '@/lib/data';

const CONTENT_KEY = 'iheal_admin_content';
const PROVIDER_KEY = 'iheal_admin_providers';

function readStore<T>(key: string): T[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(key);
    const value = raw ? JSON.parse(raw) : [];
    return Array.isArray(value) ? (value as T[]) : [];
  } catch {
    return [];
  }
}

function writeStore<T>(key: string, rows: T[]) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(key, JSON.stringify(rows));
}

export function getCustomContent(): ContentRow[] {
  return readStore<ContentRow>(CONTENT_KEY);
}

export function getCustomProviders(): ProviderRow[] {
  return readStore<ProviderRow>(PROVIDER_KEY);
}

export function getAllContent(): ContentRow[] {
  const base = getContent();
  const custom = getCustomContent();
  const merged = new Map<number, ContentRow>();
  for (const row of base) merged.set(row.id, row);
  for (const row of custom) merged.set(row.id, row);
  return [...merged.values()].sort((a, b) => b.id - a.id);
}

export function getAllProviders(): ProviderRow[] {
  const base = getProviders();
  const custom = getCustomProviders();
  const merged = new Map<number, ProviderRow>();
  for (const row of base) merged.set(row.id, row);
  for (const row of custom) merged.set(row.id, row);
  return [...merged.values()].sort((a, b) => a.name.localeCompare(b.name));
}

export function getContentById(id: number): ContentRow | null {
  return getAllContent().find((row) => row.id === id) ?? null;
}

export function getProviderById(id: number): ProviderRow | null {
  return getAllProviders().find((row) => row.id === id) ?? null;
}

export function upsertContent(row: ContentRow) {
  const custom = getCustomContent();
  const index = custom.findIndex((item) => item.id === row.id);
  if (index >= 0) custom[index] = row;
  else custom.push(row);
  writeStore(CONTENT_KEY, custom);
}

export function upsertProvider(row: ProviderRow) {
  const custom = getCustomProviders();
  const index = custom.findIndex((item) => item.id === row.id);
  if (index >= 0) custom[index] = row;
  else custom.push(row);
  writeStore(PROVIDER_KEY, custom);
}

export function nextContentId(): number {
  return Math.max(1000, ...getAllContent().map((row) => row.id)) + 1;
}

export function nextProviderId(): number {
  return Math.max(1000, ...getAllProviders().map((row) => row.id)) + 1;
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 80);
}

export function nowIso(): string {
  return new Date().toISOString();
}

export type PersistResult<T> = {
  ok: boolean;
  shared: boolean;
  message?: string;
  row?: T;
};

async function persistRow<T>(url: string, payload: unknown): Promise<PersistResult<T>> {
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      credentials: 'same-origin',
      body: JSON.stringify(payload),
    });
    let body: { success?: boolean; message?: string; data?: { row?: T } } | null = null;
    try {
      body = await response.json();
    } catch {
      body = null;
    }
    if (response.ok && body?.success) {
      return { ok: true, shared: true, row: body.data?.row };
    }
    if (response.status === 400) {
      return { ok: false, shared: false, message: body?.message ?? 'The shared store rejected this record.' };
    }
    return {
      ok: true,
      shared: false,
      message: body?.message ?? 'Saved on this device. Shared publishing is unavailable right now.',
    };
  } catch {
    return {
      ok: true,
      shared: false,
      message: 'Saved on this device. Could not reach the shared store.',
    };
  }
}

export function persistContent(row: ContentRow): Promise<PersistResult<ContentRow>> {
  return persistRow<ContentRow>('/api/admin/content', row);
}

export function persistProvider(row: ProviderRow): Promise<PersistResult<ProviderRow>> {
  return persistRow<ProviderRow>('/api/admin/providers', row);
}

export function replaceContentRow(oldId: number, row: ContentRow) {
  const custom = getCustomContent().filter((item) => item.id !== oldId && item.id !== row.id && item.slug !== row.slug);
  custom.push(row);
  writeStore(CONTENT_KEY, custom);
}

export function replaceProviderRow(oldId: number, row: ProviderRow) {
  const custom = getCustomProviders().filter((item) => item.id !== oldId && item.id !== row.id);
  custom.push(row);
  writeStore(PROVIDER_KEY, custom);
}
