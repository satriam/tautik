import { NextResponse } from "next/server";
import { run } from "@/lib/db";

// Pemeriksaan konfigurasi untuk deploy: tidak membocorkan nilai apa pun, hanya status.
export async function GET() {
  const status = {
    databaseUrl: process.env.DATABASE_URL ? "diatur" : "KOSONG",
    secret: process.env.TAUTIK_SECRET ? (process.env.TAUTIK_SECRET.length >= 32 ? "diatur" : "TERLALU PENDEK (min 32)") : "kosong (butuh folder data yang bisa ditulis)",
    database: "belum dicek",
  };
  try {
    await run("SELECT 1");
    status.database = "terhubung";
  } catch (e) {
    console.error("[health] koneksi database gagal:", e); // detail hanya di log server
    status.database = process.env.DATABASE_URL ? "GAGAL TERHUBUNG (cek host, port, SSL, dan kredensial)" : "tidak diatur";
  }
  const ok = status.database === "terhubung" && status.secret !== "TERLALU PENDEK (min 32)";
  return NextResponse.json({ ok, ...status }, { status: ok ? 200 : 503, headers: { "Cache-Control": "no-store" } });
}
