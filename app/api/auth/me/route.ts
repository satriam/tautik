import { NextResponse } from "next/server";
import { COOKIE } from "@/lib/auth";
import { sessionInfo } from "@/lib/session";

export async function GET() {
  const { user, stale } = await sessionInfo();
  if (user) return NextResponse.json({ username: user.username, exp: user.exp });
  const res = NextResponse.json({ error: "Belum masuk", expired: stale }, { status: 401 });
  if (stale) res.cookies.delete(COOKIE); // token mati: bersihkan agar pengguna benar-benar keluar
  return res;
}
