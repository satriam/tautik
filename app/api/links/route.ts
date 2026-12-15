import { NextRequest, NextResponse } from "next/server";
import { DURATIONS, isDurationKey } from "@/lib/duration";
import type { Link } from "@/lib/links";
import { createLink, isExpired, listLinks } from "@/lib/links";
import { daily } from "@/lib/stats";
import { clientIp, currentOwner } from "@/lib/session";
import { TRIAL_MAX_LINKS } from "@/lib/trial";
import { parseUrl, rateLimit } from "@/lib/validate";

const DAYS = 14;
// Hanya kolom yang aman dikirim ke browser (tanpa riwayat klik mentah).
const pub = (l: Link) => ({ code: l.code, url: l.url, clicks: l.clicks, createdAt: l.createdAt, expiresAt: l.expiresAt, expired: isExpired(l) });
const unauthorized = () => NextResponse.json({ error: "Belum masuk" }, { status: 401 });

export async function GET() {
  const owner = await currentOwner();
  if (!owner) return unauthorized();
  const rows = (await listLinks(owner)).map((l) => ({ ...pub(l), daily: daily(l.hits ?? [], DAYS).map((d) => d.n) }));
  return NextResponse.json({ days: daily([], DAYS).map((d) => d.day), links: rows });
}

export async function POST(req: NextRequest) {
  const owner = await currentOwner();
  if (!owner) return unauthorized();
  if (!rateLimit(clientIp(req))) return NextResponse.json({ error: "Terlalu banyak permintaan" }, { status: 429 });

  const body = await req.json().catch(() => null);
  const url = parseUrl(body?.url, req.nextUrl.host);
  if (!url) return NextResponse.json({ error: "URL tidak valid (harus http/https)" }, { status: 400 });
  const duration = body?.duration ?? "never";
  if (!isDurationKey(duration)) return NextResponse.json({ error: "Durasi tidak valid" }, { status: 400 });

  const link = await createLink(url, owner, DURATIONS[duration].ms);
  if (!link) return NextResponse.json({ error: `Mode percobaan dibatasi ${TRIAL_MAX_LINKS} tautan. Daftar untuk tautan tanpa batas.` }, { status: 403 });
  return NextResponse.json(pub(link), { status: 201 });
}
