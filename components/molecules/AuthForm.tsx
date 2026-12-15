"use client";

import { FormEvent, useState } from "react";
import type { AuthMode } from "../organisms/AuthDialog";

export default function AuthForm({ mode, onMode, onAuth }: { mode: AuthMode; onMode: (m: AuthMode) => void; onAuth: (username: string) => void }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const res = await fetch(`/api/auth/${mode === "masuk" ? "login" : "register"}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    setBusy(false);
    const data = await res.json().catch(() => null);
    if (!res.ok) return setError(data?.error ?? "Gagal, coba lagi");
    onAuth(data.username);
  }

  return (
    <div className="auth">
      <div className="tabs" role="tablist">
        {(["masuk", "daftar"] as const).map((m) => (
          <button key={m} role="tab" aria-selected={mode === m} className={mode === m ? "on" : ""} onClick={() => { onMode(m); setError(""); }}>
            {m === "masuk" ? "Masuk" : "Daftar"}
          </button>
        ))}
      </div>
      <form onSubmit={submit} className="auth-form">
        <label>
          Nama pengguna
          <input value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" autoFocus required minLength={3} maxLength={32} />
        </label>
        <label>
          Kata sandi
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={mode === "masuk" ? "current-password" : "new-password"} required minLength={8} maxLength={128} />
        </label>
        <p className="error" role="alert">{error}</p>
        <button className="primary block-btn" disabled={busy}>{busy ? "Memproses…" : mode === "masuk" ? "Masuk" : "Buat akun"}</button>
      </form>
    </div>
  );
}
