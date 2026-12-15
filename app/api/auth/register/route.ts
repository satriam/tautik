import { NextRequest, NextResponse } from "next/server";
import { validateCreds } from "@/lib/auth";
import { clientIp, setSessionCookie } from "@/lib/session";
import { createUser } from "@/lib/users";
import { rateLimit } from "@/lib/validate";

export async function POST(req: NextRequest) {
  if (!rateLimit(`auth:${clientIp(req)}`, 10)) return NextResponse.json({ error: "Terlalu banyak percobaan, coba lagi sebentar" }, { status: 429 });

  const body = await req.json().catch(() => null);
  const username = String(body?.username ?? "").trim().toLowerCase();
  const password = String(body?.password ?? "");
  const invalid = validateCreds(username, password);
  if (invalid) return NextResponse.json({ error: invalid }, { status: 400 });

  const user = await createUser(username, password);
  if (!user) return NextResponse.json({ error: "Nama pengguna sudah dipakai" }, { status: 409 });
  return setSessionCookie(req, NextResponse.json({ username: user.username }, { status: 201 }), user.id);
}
