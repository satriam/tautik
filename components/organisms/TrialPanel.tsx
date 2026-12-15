"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import CopyButton from "../atoms/CopyButton";
import { useLinks } from "../hooks/useLinks";
import QrDialog from "../molecules/QrDialog";
import ShortenForm from "../molecules/ShortenForm";
import { useAuth } from "../providers/AuthProvider";
import LinkRows from "./LinkRows";

// Pemendek di beranda. Tanpa akun = mode percobaan (di memori, hilang saat halaman dimuat ulang).
export default function TrialPanel() {
  const { user, openAuth } = useAuth();
  const [state, setState] = useState<"mulai" | "siap" | "penuh">("mulai");
  const [notice, setNotice] = useState("");
  const [fresh, setFresh] = useState("");
  const [qr, setQr] = useState<string | null>(null);
  const trial = user === null;
  const { links, loaded, unauthorized, load } = useLinks(trial && state === "siap");

  // Tiap halaman dimuat tanpa akun: mulai sesi percobaan baru (server menghapus yang lama).
  useEffect(() => {
    if (!trial) return;
    let live = true;
    fetch("/api/trial/start", { method: "POST" }).then(async (r) => {
      if (!live) return;
      if (r.ok) return setState("siap");
      setNotice((await r.json().catch(() => null))?.error ?? "Mode percobaan tidak tersedia");
      setState("penuh");
    });
    return () => {
      live = false;
    };
  }, [trial]);

  if (user) {
    return (
      <div className="signed">
        <div>
          <b>Halo, @{user}</b>
          <p className="muted">Tautan, statistik, dan QR kamu menunggu di dashboard dan workspace.</p>
        </div>
        <div className="row">
          <Link className="btn primary" href="/workspace">Buka workspace</Link>
          <Link className="btn secondary lgish" href="/dashboard">Dashboard</Link>
        </div>
      </div>
    );
  }

  const ready = trial && state === "siap" && !unauthorized;
  return (
    <div className="trial-panel">
      <ShortenForm disabled={!ready} onCreated={(c) => { setFresh(c); load(); }} />
      <div className="trial">
        <span className="badge">Mode percobaan</span>
        <p>{notice || "Tautan hilang saat halaman dimuat ulang atau setelah 30 menit tidak aktif. Maksimal 10 tautan."}</p>
        <button className="secondary" onClick={() => openAuth("daftar")}>Simpan permanen, daftar gratis</button>
      </div>

      {ready && fresh && (
        <div className="result">
          <span className="dot" aria-hidden />
          <span>Tautan siap:</span>
          <a className="short" href={`/${fresh}`} target="_blank" rel="noreferrer">/{fresh}</a>
          <span className="grow" />
          <CopyButton path={`/${fresh}`} />
          <button className="secondary" onClick={() => setQr(fresh)}>Kode QR</button>
        </div>
      )}

      {ready && loaded && links.length > 0 && (
        <section className="panel" aria-label="Tautan percobaan">
          <div className="panel-head">
            <h2>Tautan percobaan</h2>
            <span className="badge">{links.length}/10</span>
          </div>
          <LinkRows links={links} fresh={fresh} canStats={false} onChanged={load} onQr={setQr} />
        </section>
      )}
      <QrDialog code={qr} onClose={() => setQr(null)} />
    </div>
  );
}
