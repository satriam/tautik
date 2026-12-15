"use client";

import { FormEvent, useState } from "react";
import { DURATIONS, DurationKey } from "@/lib/duration";
import { useAuth } from "../providers/AuthProvider";

// Formulir pemendek yang lebar dan besar. `onCreated` menerima kode tautan baru.
export default function ShortenForm({ onCreated, disabled }: { onCreated: (code: string) => void; disabled?: boolean }) {
  const [url, setUrl] = useState("");
  const [duration, setDuration] = useState<DurationKey>("never");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const { expire } = useAuth();

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const res = await fetch("/api/links", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url, duration }),
    });
    setBusy(false);
    const data = await res.json().catch(() => null);
    if (res.status === 401) {
      expire(); // akun: JWT habis, keluar otomatis (no-op untuk mode percobaan)
      return setError("Sesi berakhir. Muat ulang halaman.");
    }
    if (!res.ok) return setError(data?.error ?? "Gagal membuat tautan");
    setUrl("");
    onCreated(data.code);
  }

  return (
    <>
      <form onSubmit={submit} className="shorten">
        <label className="shorten-field">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1" />
          </svg>
          <span className="sr-only">URL panjang</span>
          <input
            type="url"
            required
            disabled={disabled}
            placeholder="Tempel URL panjang di sini, mis. https://contoh.com/halaman/panjang"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
          />
        </label>
        <select className="shorten-dur" aria-label="Masa berlaku tautan" value={duration} onChange={(e) => setDuration(e.target.value as DurationKey)}>
          {Object.entries(DURATIONS).map(([k, d]) => (
            <option key={k} value={k}>{d.label}</option>
          ))}
        </select>
        <button className="primary lg" disabled={busy || disabled}>{busy ? "Memproses…" : "Pendekkan"}</button>
      </form>
      <p className="error" role="alert">{error}</p>
    </>
  );
}
