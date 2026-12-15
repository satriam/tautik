import { NextRequest, NextResponse } from "next/server";
import { hashPassword, verifyPassword } from "@/lib/auth";
import { clientIp, setSessionCookie } from "@/lib/session";
import { findUser } from "@/lib/users";
import { rateLimit } from "@/lib/validate";

// Hash palsu agar waktu respons sama baik nama pengguna ada maupun tidak.
const dummy = hashPassword("tidak-dipakai");

export async function POST(req: NextRequest) {
  if (!rateLimit(`auth:${clientIp(req)}`, 10)) return NextResponse.json({ error: "Terlalu banyak percobaan, coba lagi sebentar" }, { status: 429 });

  const body = await req.json().catch(() => null);
  const username = String(body?.username ?? "").trim().toLowerCase();
  const password = String(body?.password ?? "");
  const user = await findUser(username);
  const ok = await verifyPassword(password, user?.passwordHash ?? (await dummy));
  if (!user || !ok) return NextResponse.json({ error: "Nama pengguna atau kata sandi salah" }, { status: 401 });
  return setSessionCookie(req, NextResponse.json({ username: user.username }), user.id);
}
