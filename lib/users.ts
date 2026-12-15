import { randomBytes } from "crypto";
import { hashPassword } from "./auth.ts";
import { run } from "./db.ts";

export type User = { id: string; username: string; passwordHash: string };
type Row = { id: string; username: string; password_hash: string };
const toUser = (r: Row | undefined): User | null => (r ? { id: r.id, username: r.username, passwordHash: r.password_hash } : null);

export const findUser = async (username: string) =>
  toUser((await run<Row>("SELECT id, username, password_hash FROM users WHERE username = $1", [username])).rows[0]);
export const getUser = async (id: string) =>
  toUser((await run<Row>("SELECT id, username, password_hash FROM users WHERE id = $1", [id])).rows[0]);

// null kalau nama pengguna sudah dipakai (dijaga oleh UNIQUE di database, jadi aman dari balapan).
export async function createUser(username: string, password: string) {
  const id = randomBytes(16).toString("hex");
  const passwordHash = await hashPassword(password);
  try {
    await run("INSERT INTO users (id, username, password_hash) VALUES ($1, $2, $3)", [id, username, passwordHash]);
  } catch (e) {
    if ((e as { code?: string }).code === "23505") return null; // unique_violation
    throw e;
  }
  return { id, username, passwordHash };
}
