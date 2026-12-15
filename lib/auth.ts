import { randomBytes, scrypt as scryptCb, timingSafeEqual } from "crypto";
import { promises as fs } from "fs";
import { jwtVerify, SignJWT } from "jose";
import path from "path";
import { promisify } from "util";
import { DATA_DIR } from "./paths.ts";

const scrypt = promisify(scryptCb) as (pw: string, salt: Buffer, len: number) => Promise<Buffer>;

export const COOKIE = "tautik_session";
// Masa berlaku JWT (detik). Setelah lewat, pengguna otomatis keluar.
export const SESSION_SECONDS = Number(process.env.TAUTIK_SESSION_SECONDS) || 7 * 86400;
const ISSUER = "tautik";
const USERNAME_RE = /^[a-z0-9_.-]{3,32}$/;

// Mengembalikan pesan galat, atau null kalau valid. `username` harus sudah huruf kecil.
export function validateCreds(username: string, password: string) {
  if (!USERNAME_RE.test(username)) return "Nama pengguna 3-32 karakter: huruf kecil, angka, titik, garis bawah, atau strip";
  if (password.length < 8 || password.length > 128) return "Kata sandi 8-128 karakter";
  return null;
}

export async function hashPassword(pw: string) {
  const salt = randomBytes(16);
  return `${salt.toString("hex")}:${(await scrypt(pw, salt, 64)).toString("hex")}`;
}

export async function verifyPassword(pw: string, stored: string) {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const expected = Buffer.from(hash, "hex");
  const got = await scrypt(pw, Buffer.from(salt, "hex"), expected.length);
  return got.length === expected.length && timingSafeEqual(got, expected);
}

let secret: Promise<Uint8Array> | undefined;
// Kunci HS256: dari TAUTIK_SECRET (minimal 32 karakter), atau dibuat sekali dan disimpan di data/secret.key.
function getSecret() {
  return (secret ??= (async () => {
    if (process.env.TAUTIK_SECRET) {
      if (process.env.TAUTIK_SECRET.length < 32) throw new Error("TAUTIK_SECRET minimal 32 karakter");
      return new TextEncoder().encode(process.env.TAUTIK_SECRET);
    }
    const file = path.join(DATA_DIR, "secret.key");
    try {
      await fs.mkdir(DATA_DIR, { recursive: true });
      try {
        await fs.writeFile(file, randomBytes(32).toString("hex"), { flag: "wx", mode: 0o600 });
      } catch (e) {
        if ((e as NodeJS.ErrnoException).code !== "EEXIST") throw e;
      }
      return new TextEncoder().encode((await fs.readFile(file, "utf8")).trim());
    } catch {
      // hosting serverless (mis. Vercel) punya sistem berkas baca-saja
      throw new Error("TAUTIK_SECRET belum diatur dan data/secret.key tidak bisa dibuat. Isi TAUTIK_SECRET (minimal 32 karakter).");
    }
  })());
}

// JWT HS256: sub = id pengguna, iss = tautik, exp = iat + SESSION_SECONDS.
export async function signSession(userId: string, now = Date.now()) {
  const iat = Math.floor(now / 1000);
  return new SignJWT({})
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(userId)
    .setIssuer(ISSUER)
    .setIssuedAt(iat)
    .setExpirationTime(iat + SESSION_SECONDS)
    .sign(await getSecret());
}

// Mengembalikan { id, exp } kalau tanda tangan benar dan belum kedaluwarsa, selain itu null (tidak pernah melempar).
export async function readSession(token: string | undefined, now = Date.now()) {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, await getSecret(), {
      algorithms: ["HS256"], // tolak "none" dan algoritma lain
      issuer: ISSUER,
      currentDate: new Date(now),
      requiredClaims: ["sub", "exp"],
    });
    return { id: payload.sub!, exp: payload.exp! };
  } catch {
    return null;
  }
}
