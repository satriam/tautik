"use client";

import { useEffect, useMemo, useState } from "react";
import CopyButton from "../atoms/CopyButton";
import { useLinks } from "../hooks/useLinks";
import QrDialog from "../molecules/QrDialog";
import ShortenForm from "../molecules/ShortenForm";
import { useAuth } from "../providers/AuthProvider";
import LinkRows from "./LinkRows";

type Filter = "semua" | "diklik" | "belum" | "kedaluwarsa";
const filters: { id: Filter; label: string }[] = [
  { id: "semua", label: "Semua" },
  { id: "diklik", label: "Sudah diklik" },
  { id: "belum", label: "Belum diklik" },
  { id: "kedaluwarsa", label: "Kedaluwarsa" },
];

export default function Workspace() {
  const { expire } = useAuth();
  const { links, loaded, unauthorized, load } = useLinks(true);
  const [fresh, setFresh] = useState("");
  const [qr, setQr] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<Filter>("semua");
  const [sort, setSort] = useState<"baru" | "klik">("baru");

  useEffect(() => {
    if (unauthorized) expire(); // 401 = JWT habis, langsung keluar
  }, [unauthorized, expire]);

  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const f = links.filter(
      (l) =>
        (!needle || l.url.toLowerCase().includes(needle) || l.code.toLowerCase().includes(needle)) &&
        (filter === "semua" || (filter === "diklik" ? l.clicks > 0 : filter === "belum" ? l.clicks === 0 : l.expired)),
    );
    return sort === "klik" ? [...f].sort((a, b) => b.clicks - a.clicks) : f;
  }, [links, q, filter, sort]);

  return (
    <>
      <section className="panel compose">
        <h2>Pendekkan tautan baru</h2>
        <p className="muted">Tempel URL, lalu salin tautan pendek atau unduh kode QR-nya.</p>
        <ShortenForm onCreated={(c) => { setFresh(c); load(); }} />
        {fresh && (
          <div className="result">
            <span className="dot" aria-hidden />
            <span>Tautan siap:</span>
            <a className="short" href={`/${fresh}`} target="_blank" rel="noreferrer">/{fresh}</a>
            <span className="grow" />
            <CopyButton path={`/${fresh}`} />
            <button className="secondary" onClick={() => setQr(fresh)}>Kode QR</button>
          </div>
        )}
      </section>

      <section className="panel" aria-label="Daftar tautan">
        <div className="panel-head wrap-head">
          <h2>Semua tautan</h2>
          <span className="badge">{links.length}</span>
          <span className="grow" />
          <div className="seg" role="group" aria-label="Filter">
            {filters.map((f) => (
              <button key={f.id} aria-pressed={filter === f.id} className={filter === f.id ? "on" : ""} onClick={() => setFilter(f.id)}>{f.label}</button>
            ))}
          </div>
          <input className="search" type="search" aria-label="Cari tautan" placeholder="Cari tautan…" value={q} onChange={(e) => setQ(e.target.value)} />
          <select aria-label="Urutkan" value={sort} onChange={(e) => setSort(e.target.value as "baru" | "klik")}>
            <option value="baru">Terbaru</option>
            <option value="klik">Klik terbanyak</option>
          </select>
        </div>
        {!loaded ? (
          <p className="empty">Memuat…</p>
        ) : links.length === 0 ? (
          <p className="empty">Belum ada tautan. Tempel URL pertama di atas.</p>
        ) : shown.length === 0 ? (
          <p className="empty">Tidak ada tautan yang cocok.</p>
        ) : (
          <LinkRows links={shown} fresh={fresh} canStats onChanged={load} onQr={setQr} />
        )}
      </section>
      <QrDialog code={qr} onClose={() => setQr(null)} />
    </>
  );
}
