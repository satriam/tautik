import { NextRequest, NextResponse } from "next/server";
import { clientIp, setTrialCookie, TRIAL_COOKIE } from "@/lib/session";
import { startTrial } from "@/lib/trial";
import { rateLimit } from "@/lib/validate";

// Dipanggil setiap halaman dimuat: sesi percobaan lama dihapus, yang baru kosong.
export async function POST(req: NextRequest) {
  if (!rateLimit(`trial:${clientIp(req)}`, 30)) return NextResponse.json({ error: "Terlalu banyak permintaan" }, { status: 429 });
  const fresh = startTrial(req.cookies.get(TRIAL_COOKIE)?.value);
  if (!fresh) return NextResponse.json({ error: "Mode percobaan sedang penuh, silakan daftar" }, { status: 503 });
  return setTrialCookie(req, NextResponse.json({ ok: true }), fresh);
}
