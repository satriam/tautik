"use client";

import { useEffect, useRef } from "react";
import Logo from "../atoms/Logo";
import AuthForm from "../molecules/AuthForm";

export type AuthMode = "masuk" | "daftar";

const perks = ["Tautan tersimpan permanen di database", "Statistik lengkap per tautan", "Dashboard dan workspace pribadi"];

export default function AuthDialog({
  mode,
  notice,
  onMode,
  onClose,
  onAuth,
}: {
  mode: AuthMode | null;
  notice?: string;
  onMode: (m: AuthMode) => void;
  onClose: () => void;
  onAuth: (username: string) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (mode && !d.open) d.showModal();
    if (!mode && d.open) d.close();
  }, [mode]);

  return (
    <dialog ref={ref} className="dialog auth-dialog" aria-label="Masuk atau daftar" onClose={onClose} onClick={(e) => e.target === ref.current && onClose()}>
      {mode && (
        <div className="auth-in">
          <button className="x" aria-label="Tutup" onClick={onClose}>×</button>
          <span className="brand"><Logo size={28} /></span>
          <div>
            <h2>{mode === "masuk" ? "Selamat datang kembali" : "Buat akun Tautik"}</h2>
            <p className="muted">
              {mode === "masuk" ? "Masuk untuk membuka dashboard dan workspace kamu." : "Gratis, tanpa email. Cukup nama pengguna dan kata sandi."}
            </p>
          </div>
          {notice && <p className="notice" role="status">{notice}</p>}
          <AuthForm mode={mode} onMode={onMode} onAuth={onAuth} />
          {mode === "daftar" && (
            <ul className="perks">
              {perks.map((p) => (
                <li key={p}><span aria-hidden>✓</span>{p}</li>
              ))}
            </ul>
          )}
        </div>
      )}
    </dialog>
  );
}
