import assert from "node:assert/strict";
import { after, test } from "node:test";

// Tes yang memakai database berjalan di skema PostgreSQL sementara (dibuang setelah selesai).
const hasDb = !!process.env.DATABASE_URL;
const dbOpts = { skip: hasDb ? false : "DATABASE_URL belum diatur" };
const schema = `test_${Date.now()}_${Math.floor(Math.random() * 1e6)}`;
process.env.TAUTIK_DB_SCHEMA = schema;
process.env.TAUTIK_SECRET = "rahasia-uji-yang-cukup-panjang-32+";
process.env.TAUTIK_SESSION_SECONDS = "3600";

after(async () => {
  if (!hasDb) return;
  const { run, closeDb } = await import("../lib/db.ts");
  await run(`DROP SCHEMA IF EXISTS ${schema} CASCADE`);
  await closeDb();
});

test("parseUrl", async () => {
  const { parseUrl } = await import("../lib/validate.ts");
  assert.equal(parseUrl("https://example.com/a?b=1"), "https://example.com/a?b=1");
  assert.equal(parseUrl("javascript:alert(1)"), null);
  assert.equal(parseUrl("ftp://x.com"), null);
  assert.equal(parseUrl("https://u:p@x.com"), null);
  assert.equal(parseUrl("https://me.com/x", "me.com"), null);
  assert.equal(parseUrl("bukan url"), null);
});

test("rateLimit", async () => {
  const { rateLimit } = await import("../lib/validate.ts");
  for (let i = 0; i < 3; i++) assert.ok(rateLimit("k", 3, 1000, 0));
  assert.ok(!rateLimit("k", 3, 1000, 0));
  assert.ok(rateLimit("k", 3, 1000, 5000));
});

test("stats helpers", async () => {
  const { daily, tally, parseUA, refHost, dayKey } = await import("../lib/stats.ts");
  const now = Date.parse("2026-12-15T05:00:00Z");
  const d = daily([{ t: now }, { t: now - 1000 }, { t: now - 864e5 }, { t: now - 30 * 864e5 }], 14, now);
  assert.equal(d.length, 14);
  assert.equal(d.at(-1)?.n, 2);
  assert.equal(d.at(-2)?.n, 1);
  assert.equal(d.reduce((s, x) => s + x.n, 0), 3); // klik di luar 14 hari diabaikan
  assert.equal(d.at(-1)?.day, dayKey(now));
  assert.deepEqual(tally(["a", "b", "b"]), [{ label: "b", n: 2 }, { label: "a", n: 1 }]);
  assert.deepEqual(parseUA("Mozilla/5.0 (iPhone; CPU iPhone OS 17) AppleWebKit Mobile Safari/604"), { dev: "Ponsel", br: "Safari" });
  assert.equal(parseUA("Mozilla/5.0 (Windows NT 10) Chrome/120 Edg/120").br, "Edge");
  assert.equal(parseUA("WhatsApp/2.23").dev, "Bot");
  assert.equal(refHost("https://www.google.com/search?q=x"), "google.com");
  assert.equal(refHost(null), "Langsung");
});

test("auth: kata sandi dan sesi", async () => {
  const { hashPassword, verifyPassword, signSession, readSession, validateCreds } = await import("../lib/auth.ts");
  const h = await hashPassword("kata-sandi-1");
  assert.ok(await verifyPassword("kata-sandi-1", h));
  assert.ok(!(await verifyPassword("salah-sandi", h)));
  assert.ok(!(await verifyPassword("x", "rusak")));

  // JWT: berlaku sampai exp, lalu otomatis ditolak
  const t = await signSession("abc123", 1_000_000);
  assert.equal(t.split(".").length, 3);
  assert.deepEqual(await readSession(t, 1_000_000 + 1000), { id: "abc123", exp: 1000 + 3600 });
  assert.ok(await readSession(t, 1_000_000 + 3599_000)); // sedetik sebelum habis
  assert.equal(await readSession(t, 1_000_000 + 3600_000), null); // tepat habis
  assert.equal(await readSession(t, 1_000_000 + 864e5), null);

  // dirusak atau dipalsukan
  const [hd, p, sig] = t.split(".");
  const b64 = (o: object) => Buffer.from(JSON.stringify(o)).toString("base64url");
  const payload = JSON.parse(Buffer.from(p, "base64url").toString());
  assert.equal(await readSession(`${hd}.${b64({ ...payload, sub: "admin" })}.${sig}`, 1_001_000), null); // sub diganti
  assert.equal(await readSession(`${hd}.${b64({ ...payload, exp: payload.exp + 99999 })}.${sig}`, 1_001_000), null); // exp diperpanjang
  assert.equal(await readSession(`${b64({ alg: "none", typ: "JWT" })}.${p}.`, 1_001_000), null); // alg none
  assert.equal(await readSession(`${b64({ alg: "none", typ: "JWT" })}.${p}.${sig}`, 1_001_000), null);
  const { SignJWT } = await import("jose");
  const forge = (key: string, iss = "tautik") =>
    new SignJWT({}).setProtectedHeader({ alg: "HS256" }).setSubject("abc123").setIssuer(iss).setIssuedAt(1000).setExpirationTime(1000 + 3600).sign(new TextEncoder().encode(key));
  assert.equal(await readSession(await forge("kunci-lain-yang-juga-cukup-panjang!!"), 1_001_000), null); // kunci salah
  assert.equal(await readSession(await forge("rahasia-uji-yang-cukup-panjang-32+", "lain"), 1_001_000), null); // issuer salah
  assert.ok(await readSession(await forge("rahasia-uji-yang-cukup-panjang-32+"), 1_001_000)); // kontrol: tempaan yang benar lolos
  assert.equal(await readSession(undefined), null);
  assert.equal(await readSession("a.b"), null);
  assert.equal(await readSession("bukan-jwt"), null);

  assert.equal(validateCreds("alice_1", "12345678"), null);
  assert.ok(validateCreds("Al", "12345678")); // terlalu pendek
  assert.ok(validateCreds("ALICE", "12345678")); // huruf besar tidak lolos
  assert.ok(validateCreds("alice", "1234567")); // sandi pendek
});

test("users: nama unik, sandi tidak disimpan polos", dbOpts, async () => {
  const { createUser, findUser, getUser } = await import("../lib/users.ts");
  const u = await createUser("carol", "kata-sandi-1");
  assert.ok(u && u.passwordHash.includes(":") && !u.passwordHash.includes("kata-sandi"));
  assert.equal(await createUser("carol", "lain-lain-1"), null);
  assert.equal((await findUser("carol"))?.id, u?.id);
  assert.equal((await getUser(u!.id))?.username, "carol");
  assert.equal(await findUser("tidakada"), null);
});

test("akun (database): buat, dedupe per pemilik, klik, hapus", dbOpts, async () => {
  const { createUser } = await import("../lib/users.ts");
  const { createLink, hitLink, getLink, listLinks, deleteLink } = await import("../lib/links.ts");
  const u = (await createUser("dina", "kata-sandi-1"))!;
  const me = { kind: "user", id: u.id } as const;
  const a = (await createLink("https://a.com/", me))!;
  assert.equal((await createLink("https://a.com/", me))!.code, a.code);
  assert.notEqual((await createLink("https://b.com/", me))!.code, a.code);
  await hitLink(a.code, { ref: "Langsung", dev: "Desktop", br: "Chrome", country: "ID" });
  await hitLink(a.code);
  assert.equal(await hitLink("nope"), null);
  const got = (await getLink(a.code, me))!;
  assert.equal(got.clicks, 2);
  assert.equal(got.hits?.length, 1); // hanya klik ber-metadata yang masuk riwayat
  assert.equal((await listLinks(me)).find((l) => l.code === a.code)?.hits?.length, 1);
  assert.equal(await deleteLink(a.code, me), true);
  assert.equal(await deleteLink(a.code, me), false);
  assert.equal(await getLink(a.code, me), null);
});

test("isolasi: pengguna tidak bisa melihat, membaca, atau menghapus tautan pengguna lain", dbOpts, async () => {
  const { createUser } = await import("../lib/users.ts");
  const { createLink, listLinks, getLink, deleteLink, hitLink } = await import("../lib/links.ts");
  const alice = { kind: "user", id: (await createUser("alice", "kata-sandi-1"))!.id } as const;
  const bob = { kind: "user", id: (await createUser("bob", "kata-sandi-1"))!.id } as const;
  const mine = (await createLink("https://rahasia.com/", alice))!;
  const theirs = (await createLink("https://rahasia.com/", bob))!; // URL sama, pemilik beda
  assert.notEqual(mine.code, theirs.code); // tidak ada dedupe lintas pengguna
  assert.deepEqual((await listLinks(bob)).map((l) => l.code), [theirs.code]);
  assert.equal(await getLink(mine.code, bob), null);
  assert.equal(await deleteLink(mine.code, bob), false);
  assert.equal((await getLink(mine.code, alice))?.code, mine.code); // masih utuh
  assert.deepEqual(await hitLink(mine.code), { url: "https://rahasia.com/" }); // pengalihan tetap publik
});

test("trial: di memori, terisolasi, terbatas, dan hilang saat sesi baru", dbOpts, async () => {
  const { startTrial, endTrial, trialSession, TRIAL_MAX_LINKS, TRIAL_TTL } = await import("../lib/trial.ts");
  const { createLink, listLinks, getLink, deleteLink, hitLink } = await import("../lib/links.ts");
  const t1 = startTrial()!;
  const t2 = startTrial()!;
  const a = { kind: "trial", token: t1 } as const;
  const b = { kind: "trial", token: t2 } as const;

  const l = (await createLink("https://percobaan.com/", a))!;
  assert.equal((await createLink("https://percobaan.com/", a))!.code, l.code); // dedupe di sesi sendiri
  assert.deepEqual(await listLinks(b), []); // sesi lain tidak melihatnya
  assert.equal(await getLink(l.code, b), null);
  assert.equal(await deleteLink(l.code, b), false);
  assert.deepEqual(await hitLink(l.code, { ref: "Langsung", dev: "Desktop", br: "Chrome", country: "ID" }), { url: "https://percobaan.com/" }); // publik
  assert.equal((await getLink(l.code, a))?.clicks, 1);

  for (let i = 1; i < TRIAL_MAX_LINKS; i++) assert.ok(await createLink(`https://x.com/${i}`, a));
  assert.equal(await createLink("https://x.com/lebih", a), null); // batas tercapai

  // refresh = sesi baru: sesi lama dan tautannya hilang, tautan pendek tak lagi dialihkan
  const t3 = startTrial(t1)!;
  assert.equal(trialSession(t1), null);
  assert.deepEqual(await listLinks(a), []);
  assert.equal(await hitLink(l.code), null);
  assert.deepEqual(await listLinks({ kind: "trial", token: t3 }), []);

  // kedaluwarsa karena tidak aktif
  assert.equal(trialSession(t2, Date.now() + TRIAL_TTL + 1000), null);
  endTrial(t3);
  assert.equal(trialSession(t3), null);
});

test("negara: header CDN, pencarian IP, dan input tidak valid", async () => {
  const { countryOf } = await import("../lib/geo.ts");
  const { countryLabel } = await import("../lib/stats.ts");
  const h = (o: Record<string, string>) => new Headers(o);
  assert.equal(countryOf(h({ "cf-ipcountry": "id" })), "ID"); // header CDN didahulukan
  assert.equal(countryOf(h({ "cf-ipcountry": "XX", "x-forwarded-for": "8.8.8.8" })), "US"); // XX = tidak diketahui, lanjut ke IP
  assert.equal(countryOf(h({ "x-forwarded-for": "8.8.8.8, 10.0.0.1" })), "US"); // IP klien = yang pertama
  assert.equal(countryOf(h({ "x-forwarded-for": "114.122.10.1" })), "ID");
  assert.equal(countryOf(h({ "x-forwarded-for": "2001:4860:4860::8888" })), "US");
  assert.equal(countryOf(h({ "x-forwarded-for": "127.0.0.1" })), "ZZ"); // lokal
  assert.equal(countryOf(h({ "x-forwarded-for": "bukan-ip" })), "ZZ");
  assert.equal(countryOf(h({ "x-forwarded-for": "1".repeat(5000) })), "ZZ"); // terlalu panjang ditolak sebelum dicari
  assert.equal(countryOf(h({})), "ZZ");
  assert.equal(countryLabel("ID"), "🇮🇩 Indonesia");
  assert.equal(countryLabel("ZZ"), "🌐 Tidak diketahui");
  assert.equal(countryLabel("??"), "🌐 Tidak diketahui");
});

test("durasi: pilihan valid", async () => {
  const { DURATIONS, isDurationKey } = await import("../lib/duration.ts");
  assert.ok(isDurationKey("7d") && isDurationKey("never"));
  assert.ok(!isDurationKey("1y") && !isDurationKey("constructor") && !isDurationKey(undefined));
  assert.equal(DURATIONS["1h"].ms, 3600e3);
  assert.equal(DURATIONS.never.ms, null);
});

test("kedaluwarsa: akun (database)", dbOpts, async () => {
  const { createUser } = await import("../lib/users.ts");
  const { createLink, hitLink, getLink, listLinks, isExpired } = await import("../lib/links.ts");
  const { run } = await import("../lib/db.ts");
  const me = { kind: "user", id: (await createUser("eka", "kata-sandi-1"))!.id } as const;
  const meta = { ref: "Langsung", dev: "Desktop", br: "Chrome", country: "ID" };

  const l = (await createLink("https://berbatas.com/", me, 3600e3))!;
  assert.ok(l.expiresAt && !isExpired(l));
  assert.deepEqual(await hitLink(l.code, meta), { url: "https://berbatas.com/" });

  // lewati waktu: majukan kedaluwarsa ke masa lalu
  await run("UPDATE links SET expires_at = now() - interval '1 minute' WHERE code = $1", [l.code]);
  assert.deepEqual(await hitLink(l.code, meta), { expired: true }); // tidak dialihkan
  const after = (await getLink(l.code, me))!;
  assert.equal(after.clicks, 1); // klik setelah kedaluwarsa tidak dihitung
  assert.equal(after.hits?.length, 1);
  assert.equal(after.hits?.[0].country, "ID");
  assert.ok(isExpired(after));
  assert.equal((await listLinks(me)).length, 1); // tetap terlihat oleh pemilik

  // memendekkan URL yang sama lagi memperbarui masa berlaku (menghidupkan kembali)
  const again = (await createLink("https://berbatas.com/", me, null))!;
  assert.equal(again.code, l.code);
  assert.equal(again.expiresAt, null);
  assert.deepEqual(await hitLink(l.code, meta), { url: "https://berbatas.com/" });
});

test("kedaluwarsa: trial", dbOpts, async () => {
  const { startTrial } = await import("../lib/trial.ts");
  const { createLink, hitLink, getLink } = await import("../lib/links.ts");
  const o = { kind: "trial", token: startTrial()! } as const;
  const l = (await createLink("https://trial-berbatas.com/", o, 1))!; // 1 ms
  await new Promise((r) => setTimeout(r, 10));
  assert.deepEqual(await hitLink(l.code), { expired: true });
  assert.equal((await getLink(l.code, o))?.clicks, 0);
});

test("trial tidak butuh database (tetap jalan walau DATABASE_URL kosong)", async () => {
  const { execFileSync } = await import("node:child_process");
  const env = { ...process.env };
  delete env.DATABASE_URL;
  const script = `
    import { startTrial } from "./lib/trial.ts";
    import { createLink, hitLink } from "./lib/links.ts";
    const o = { kind: "trial", token: startTrial() };
    const l = await createLink("https://tanpa-db.com/", o);
    console.log(JSON.stringify(await hitLink(l.code, { ref: "Langsung", dev: "Desktop", br: "Chrome", country: "ID" })));`;
  const out = execFileSync(process.execPath, ["--experimental-strip-types", "--input-type=module", "-e", script], { env, encoding: "utf8" });
  assert.equal(out.trim(), JSON.stringify({ url: "https://tanpa-db.com/" }));
});
