import { randomBytes } from "crypto";
import type { Link } from "./types.ts";

// Mode percobaan: tautan hanya ada di memori server, tanpa database.
// Setiap pemuatan halaman memulai sesi baru dan menghapus sesi lama, jadi refresh = semua hilang.
export const TRIAL_TTL = 30 * 60_000; // hapus otomatis setelah 30 menit tidak aktif
export const TRIAL_MAX_LINKS = 10;
export const TRIAL_MAX_HITS = 200;
const MAX_SESSIONS = 500; // batas memori

type Session = { links: Link[]; expires: number };
const g = globalThis as unknown as { __tautikTrial?: Map<string, Session> };
const sessions = () => (g.__tautikTrial ??= new Map<string, Session>());

function sweep(now: number) {
  for (const [k, s] of sessions()) if (s.expires < now) sessions().delete(k);
}

// Mengakhiri sesi lama (kalau ada) dan membuka yang baru. null kalau server penuh.
export function startTrial(oldToken?: string, now = Date.now()) {
  if (oldToken) sessions().delete(oldToken);
  sweep(now);
  if (sessions().size >= MAX_SESSIONS) return null;
  const token = randomBytes(16).toString("hex");
  sessions().set(token, { links: [], expires: now + TRIAL_TTL });
  return token;
}

export const endTrial = (token?: string) => {
  if (token) sessions().delete(token);
};

// Sesi yang masih hidup; setiap akses memperpanjang masa aktifnya.
export function trialSession(token: string | undefined, now = Date.now()) {
  const s = token ? sessions().get(token) : undefined;
  if (!s) return null;
  if (s.expires < now) {
    sessions().delete(token!);
    return null;
  }
  s.expires = now + TRIAL_TTL;
  return s;
}

export function findTrialLink(code: string, now = Date.now()) {
  for (const s of sessions().values()) {
    if (s.expires < now) continue;
    const l = s.links.find((x) => x.code === code);
    if (l) return l;
  }
  return null;
}
