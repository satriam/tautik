"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAuth } from "../providers/AuthProvider";

// Dua langkah: klik pertama meminta konfirmasi, klik kedua menghapus.
export default function DeleteButton({ code, onDeleted, redirect }: { code: string; onDeleted?: () => void; redirect?: string }) {
  const router = useRouter();
  const { expire } = useAuth();
  const [armed, setArmed] = useState(false);
  const [busy, setBusy] = useState(false);

  async function click() {
    if (!armed) {
      setArmed(true);
      setTimeout(() => setArmed(false), 3000);
      return;
    }
    setBusy(true);
    const res = await fetch(`/api/links/${code}`, { method: "DELETE" });
    setBusy(false);
    if (res.status === 401) return expire();
    if (!res.ok && res.status !== 404) return setArmed(false);
    onDeleted?.();
    if (redirect) router.push(redirect);
  }

  return (
    <button className={`secondary${armed ? " danger" : ""}`} onClick={click} disabled={busy}>
      {armed ? "Yakin hapus?" : "Hapus"}
    </button>
  );
}
