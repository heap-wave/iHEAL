type SqliteModule = {
  DatabaseSync: new (path: string) => SqliteDatabase;
};

type SqliteStatement = {
  all: (...params: unknown[]) => unknown[];
  get: (...params: unknown[]) => unknown;
  run: (...params: unknown[]) => unknown;
};

type SqliteDatabase = {
  prepare: (sql: string) => SqliteStatement;
  exec: (sql: string) => unknown;
  close: () => void;
};

export type DBStatement = {
  all: (...params: unknown[]) => unknown[];
  get: (...params: unknown[]) => unknown;
  run: (...params: unknown[]) => unknown;
  execute: (params?: unknown[]) => unknown[];
};

export type DB = {
  prepare: (sql: string) => DBStatement;
  exec: (sql: string) => unknown;
};

const DEFAULT_DB_PATH = 'data/iheal.db';

type ProcessWithBuiltins = {
  getBuiltinModule?: (id: string) => unknown;
};

type DbCache = {
  raw: SqliteDatabase | null;
  wrapped: DB | null;
};

const globalKey = Symbol.for('iheal.db.cache');

function cache(): DbCache {
  const holder = globalThis as unknown as Record<symbol, DbCache | undefined>;
  let existing = holder[globalKey];
  if (!existing) {
    existing = { raw: null, wrapped: null };
    holder[globalKey] = existing;
  }
  return existing;
}

function loadSqlite(): SqliteModule | null {
  try {
    const getBuiltinModule = (process as unknown as ProcessWithBuiltins).getBuiltinModule;
    if (typeof getBuiltinModule !== 'function') return null;
    return (getBuiltinModule('node:sqlite') as SqliteModule) ?? null;
  } catch {
    return null;
  }
}

function loadNodeBuiltin<T>(id: string): T | null {
  try {
    const getBuiltinModule = (process as unknown as ProcessWithBuiltins).getBuiltinModule;
    if (typeof getBuiltinModule !== 'function') return null;
    return (getBuiltinModule(id) as T) ?? null;
  } catch {
    return null;
  }
}

function resolveDbPath(): string {
  const configured = process.env.IHEAL_DB_PATH?.trim();
  const relative = configured || DEFAULT_DB_PATH;
  if (relative.startsWith('/')) return relative;
  const cwd = process.cwd();
  return `${cwd.replace(/\/$/, '')}/${relative}`;
}

function normalizeParams(params: unknown[]): unknown[] {
  return params.map((value) => {
    if (value === undefined) return null;
    if (typeof value === 'boolean') return value ? 1 : 0;
    return value;
  });
}

function wrap(raw: SqliteDatabase): DB {
  return {
    prepare(sql: string) {
      const statement = raw.prepare(sql);
      return {
        all: (...params: unknown[]) => statement.all(...normalizeParams(params)),
        get: (...params: unknown[]) => statement.get(...normalizeParams(params)),
        run: (...params: unknown[]) => statement.run(...normalizeParams(params)),
        execute: (params: unknown[] = []) => statement.all(...normalizeParams(params)),
      };
    },
    exec: (sql: string) => raw.exec(sql),
  };
}

function fallback(): DB {
  const emptyStatement: DBStatement = {
    all: () => [],
    get: () => undefined,
    run: () => ({ changes: 0 }),
    execute: () => [],
  };
  return {
    prepare: () => emptyStatement,
    exec: () => undefined,
  };
}

function open(): DB | null {
  const state = cache();
  if (state.wrapped) return state.wrapped;

  const sqlite = loadSqlite();
  if (!sqlite) return null;

  try {
    const fs = loadNodeBuiltin<{ existsSync: (path: string) => boolean; mkdirSync: (path: string, options: { recursive: boolean }) => void }>(
      'node:fs',
    );
    const path = loadNodeBuiltin<{ dirname: (path: string) => string }>('node:path');
    const dbPath = resolveDbPath();
    const directory = path ? path.dirname(dbPath) : dbPath.slice(0, Math.max(0, dbPath.lastIndexOf('/')));
    if (directory && fs) {
      fs.mkdirSync(directory, { recursive: true });
    }
    const raw = new sqlite.DatabaseSync(dbPath);
    raw.exec('PRAGMA journal_mode = WAL;');
    raw.exec('PRAGMA busy_timeout = 5000;');
    state.raw = raw;
    state.wrapped = wrap(raw);
    return state.wrapped;
  } catch {
    return null;
  }
}

export function getDb(): DB {
  return open() ?? fallback();
}

export function hasDb(): boolean {
  return open() !== null;
}

export function dbPath(): string {
  return resolveDbPath();
}
