import { randomBytes } from "crypto";
import { run } from "./db.ts";
import { findTrialLink, TRIAL_MAX_HITS, TRIAL_MAX_LINKS, trialSession } from "./trial.ts";
import type { Hit, Link, Owner } from "./types.ts";

export type { Hit, Link, Owner };

const ALPHABET = "abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const newCode = () => Array.from(randomBytes(6), (b) => ALPHABET[b % ALPHABET.length]).join("");

const LIST_DAYS = 15; // klik yang dimuat untuk grafik 14 hari
const STATS_HITS = 2000; // klik terbaru yang dimuat untuk halaman statistik

type Row = { code: string; url: string; clicks: number; created_at: Date; expires_at: Date | null };
const toLink = (r: Row, hits?: Hit[]): Link => ({
  code: r.code,
  url: r.url,
  clicks: r.clicks,
  createdAt: r.created_at.toISOString(),
  expiresAt: r.expires_at?.toISOString() ?? null,
  hits,
});
const COLS = "code, url, clicks, created_at, expires_at";
const HIT_COLS = "t::float8 AS t, ref, dev, br, country";
const expiry = (ttlMs: number | null) => (ttlMs ? new Date(Date.now() + ttlMs) : null);

export const isExpired = (l: Pick<Link, "expiresAt">, now = Date.now()) => !!l.expiresAt && new Date(l.expiresAt).getTime() <= now;

// Akun tersimpan di PostgreSQL; trial hanya di memori (lihat trial.ts).
export async function listLinks(owner: Owner): Promise<Link[]> {
  if (owner.kind === "trial") return [...(trialSession(owner.token)?.links ?? [])].reverse();
  const rows = (await run<Row>(`SELECT ${COLS} FROM links WHERE owner = $1 ORDER BY created_at DESC, code`, [owner.id])).rows;
  const since = Date.now() - LIST_DAYS * 864e5;
  const hits = (
    await run<Hit & { code: string }>(
      `SELECT code, ${HIT_COLS} FROM hits WHERE t >= $1 AND code IN (SELECT code FROM links WHERE owner = $2)`,
      [since, owner.id],
    )
  ).rows;
  const by = new Map<string, Hit[]>();
  for (const { code, ...h } of hits) (by.get(code) ?? by.set(code, []).get(code)!).push(h);
  return rows.map((r) => toLink(r, by.get(r.code) ?? []));
}

export async function getLink(code: string, owner: Owner): Promise<Link | null> {
  if (owner.kind === "trial") return trialSession(owner.token)?.links.find((l) => l.code === code) ?? null;
  const row = (await run<Row>(`SELECT ${COLS} FROM links WHERE code = $1 AND owner = $2`, [code, owner.id])).rows[0];
  if (!row) return null;
  const hits = (await run<Hit>(`SELECT ${HIT_COLS} FROM hits WHERE code = $1 ORDER BY t DESC LIMIT $2`, [code, STATS_HITS])).rows;
  return toLink(row, hits.reverse());
}

// ttlMs: masa berlaku dalam milidetik, null = tanpa batas.
// URL yang sama milik pemilik yang sama tidak dibuat dobel: masa berlakunya diperbarui sesuai pilihan terbaru.
// Mengembalikan null kalau batas tautan mode percobaan tercapai.
export async function createLink(url: string, owner: Owner, ttlMs: number | null = null): Promise<Link | null> {
  if (owner.kind === "trial") {
    const s = trialSession(owner.token);
    if (!s) return null;
    const existing = s.links.find((l) => l.url === url);
    if (existing) {
      existing.expiresAt = expiry(ttlMs)?.toISOString() ?? null;
      return existing;
    }
    if (s.links.length >= TRIAL_MAX_LINKS) return null;
    // mode percobaan tidak menyentuh database; peluang bentrok dengan kode akun ~1/57^6, dan kode akun menang saat redirect
    let code = newCode();
    while (findTrialLink(code)) code = newCode();
    const link: Link = { code, url, clicks: 0, createdAt: new Date().toISOString(), expiresAt: expiry(ttlMs)?.toISOString() ?? null, hits: [] };
    s.links.push(link);
    return link;
  }
  for (;;) {
    const updated = (
      await run<Row>(`UPDATE links SET expires_at = $3 WHERE owner = $1 AND url = $2 RETURNING ${COLS}`, [owner.id, url, expiry(ttlMs)])
    ).rows[0];
    if (updated) return toLink(updated, []);
    const code = newCode();
    if (findTrialLink(code)) continue;
    const ins = await run<Row>(
      `INSERT INTO links (code, url, owner, expires_at) VALUES ($1, $2, $3, $4) ON CONFLICT DO NOTHING RETURNING ${COLS}`,
      [code, url, owner.id, expiry(ttlMs)],
    );
    if (ins.rows[0]) return toLink(ins.rows[0], []);
    // bentrok kode atau balapan pembuatan: ulangi
  }
}

export type HitResult = { url: string } | { expired: true } | null;

// Publik: siapa pun yang membuka tautan pendek dialihkan dan kliknya dicatat. Tautan kedaluwarsa tidak dialihkan.
export async function hitLink(code: string, meta?: Omit<Hit, "t">): Promise<HitResult> {
  const t = findTrialLink(code); // memori dulu: murah, dan tautan percobaan tetap jalan walau database mati
  if (t) {
    if (isExpired(t)) return { expired: true };
    t.clicks++;
    if (meta) {
      const hits = (t.hits ??= []);
      hits.push({ t: Date.now(), ...meta });
      if (hits.length > TRIAL_MAX_HITS) hits.splice(0, hits.length - TRIAL_MAX_HITS);
    }
    return { url: t.url };
  }
  const row = (
    await run<{ url: string }>(
      "UPDATE links SET clicks = clicks + 1 WHERE code = $1 AND (expires_at IS NULL OR expires_at > now()) RETURNING url",
      [code],
    )
  ).rows[0];
  if (row) {
    if (meta) {
      await run("INSERT INTO hits (code, t, ref, dev, br, country) VALUES ($1, $2, $3, $4, $5, $6)", [code, Date.now(), meta.ref, meta.dev, meta.br, meta.country]);
    }
    return { url: row.url };
  }
  return (await run("SELECT 1 FROM links WHERE code = $1", [code])).rowCount ? { expired: true } : null;
}

export async function deleteLink(code: string, owner: Owner): Promise<boolean> {
  if (owner.kind === "trial") {
    const links = trialSession(owner.token)?.links;
    const i = links?.findIndex((l) => l.code === code) ?? -1;
    if (!links || i < 0) return false;
    links.splice(i, 1);
    return true;
  }
  return ((await run("DELETE FROM links WHERE code = $1 AND owner = $2", [code, owner.id])).rowCount ?? 0) > 0;
}
