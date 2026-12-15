import { io } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { NextRequest, NextResponse } from "next/server";
import { COOKIE, readSession, SESSION_SECONDS, signSession } from "./auth.ts";
import type { Owner } from "./links.ts";
import { endTrial, trialSession } from "./trial.ts";
import { getUser } from "./users.ts";

export const TRIAL_COOKIE = "tautik_trial";

// Pengguna dari JWT di cookie. `stale` = ada token tetapi tidak berlaku lagi (kedaluwarsa, rusak, atau akun sudah dihapus).
export async function sessionInfo() {
  await io(); // pembacaan waktu (kedaluwarsa JWT) harus terjadi saat permintaan, bukan saat prerender
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return { user: null, stale: false };
  const s = await readSession(token);
  const u = s && (await getUser(s.id));
  return u && s ? { user: { id: u.id, username: u.username, exp: s.exp }, stale: false } : { user: null, stale: true };
}

// Id pengguna terdaftar yang sedang masuk, atau null.
export async function currentUserId() {
  return (await sessionInfo()).user?.id ?? null;
}

// Untuk halaman khusus akun: sesi tidak berlaku = diarahkan ke beranda (dengan pesan kalau tadinya sudah masuk).
export async function requireUser() {
  const { user, stale } = await sessionInfo();
  if (!user) redirect(stale ? "/?masuk=1&expired=1" : "/?masuk=1");
  return user;
}

// Siapa yang meminta: akun terdaftar, sesi percobaan, atau tidak ada.
export async function currentOwner(): Promise<Owner | null> {
  const id = await currentUserId();
  if (id) return { kind: "user", id };
  const trial = (await cookies()).get(TRIAL_COOKIE)?.value;
  return trial && trialSession(trial) ? { kind: "trial", token: trial } : null;
}

const secure = (req: NextRequest) => req.nextUrl.protocol === "https:" || req.headers.get("x-forwarded-proto") === "https";

export async function setSessionCookie(req: NextRequest, res: NextResponse, userId: string) {
  // masuk/daftar mengakhiri sesi percobaan; tautan percobaan tidak ikut pindah ke akun
  endTrial(req.cookies.get(TRIAL_COOKIE)?.value);
  res.cookies.delete(TRIAL_COOKIE);
  res.cookies.set(COOKIE, await signSession(userId), {
    httpOnly: true,
    sameSite: "lax",
    secure: secure(req),
    path: "/",
    maxAge: SESSION_SECONDS, // cookie ikut hilang saat JWT habis
  });
  return res;
}

export function setTrialCookie(req: NextRequest, res: NextResponse, value: string) {
  // cookie sesi (tanpa maxAge): hilang saat browser ditutup
  res.cookies.set(TRIAL_COOKIE, value, { httpOnly: true, sameSite: "lax", secure: secure(req), path: "/" });
  return res;
}

export const clientIp = (req: NextRequest) => req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
