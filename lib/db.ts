import { Pool, type QueryResult, type QueryResultRow } from "pg";

// Satu pool per proses; globalThis agar tidak dobel saat modul dimuat ulang atau terpecah antar rute.
const g = globalThis as unknown as { __tautikPg?: { pool: Pool; ready: Promise<void> } };

const SCHEMA = `
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    username TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
  );
  CREATE TABLE IF NOT EXISTS links (
    code TEXT PRIMARY KEY,
    url TEXT NOT NULL,
    owner TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    clicks INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (owner, url)
  );
  CREATE TABLE IF NOT EXISTS hits (
    id BIGSERIAL PRIMARY KEY,
    code TEXT NOT NULL REFERENCES links(code) ON DELETE CASCADE,
    t BIGINT NOT NULL,
    ref TEXT NOT NULL,
    dev TEXT NOT NULL,
    br TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS hits_code_t ON hits (code, t);
  ALTER TABLE links ADD COLUMN IF NOT EXISTS expires_at TIMESTAMPTZ;
  ALTER TABLE hits ADD COLUMN IF NOT EXISTS country TEXT NOT NULL DEFAULT 'ZZ';
`;

function open() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL belum diatur (lihat .env.example)");
  // TAUTIK_DB_SCHEMA: dipakai tes agar data uji terpisah di skema sendiri
  const schema = process.env.TAUTIK_DB_SCHEMA;
  // serverless (Vercel): satu koneksi per instance agar database tidak kehabisan koneksi
  const max = Number(process.env.TAUTIK_DB_POOL) || (process.env.VERCEL ? 1 : 10);
  const pool = new Pool({ connectionString: url, max, ...(schema && { options: `-c search_path=${schema}` }) });
  const ready = (async () => {
    if (schema) await pool.query(`CREATE SCHEMA IF NOT EXISTS ${schema}`);
    await pool.query(SCHEMA);
  })();
  ready.catch(() => {}); // galat dilaporkan lewat query pertama; jangan jadi unhandled rejection
  return { pool, ready };
}

const conn = () => (g.__tautikPg ??= open());

export async function run<T extends QueryResultRow = QueryResultRow>(text: string, params: unknown[] = []): Promise<QueryResult<T>> {
  const { pool, ready } = conn();
  await ready;
  return pool.query<T>(text, params);
}

export const closeDb = async () => {
  await g.__tautikPg?.pool.end();
  g.__tautikPg = undefined;
};
