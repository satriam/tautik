"use client";

import { useRouter } from "next/navigation";
import { createContext, ReactNode, useCallback, useContext, useEffect, useRef, useState } from "react";
import AuthDialog, { AuthMode } from "../organisms/AuthDialog";

type Ctx = {
  user: string | null | undefined; // undefined = belum dicek, null = belum masuk
  openAuth: (mode?: AuthMode) => void;
  logout: () => Promise<void>;
  expire: () => Promise<void>; // dipanggil saat server menjawab 401: sesi JWT habis, langsung keluar
};

const AuthCtx = createContext<Ctx>({ user: undefined, openAuth: () => {}, logout: async () => {}, expire: async () => {} });
export const useAuth = () => useContext(AuthCtx);

const EXPIRED_NOTICE = "Sesi kamu telah berakhir. Silakan masuk lagi.";
const MAX_TIMER = 2 ** 31 - 1; // batas setTimeout

export default function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<string | null | undefined>(undefined);
  const [mode, setMode] = useState<AuthMode | null>(null);
  const [notice, setNotice] = useState("");
  const userRef = useRef<string | null | undefined>(undefined);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const apply = useCallback((name: string | null) => {
    userRef.current = name;
    setUser(name);
  }, []);

  // Keluar tanpa menunggu pengguna: hapus cookie, bersihkan status, buka dialog masuk dengan pesan.
  const expire = useCallback(async () => {
    if (!userRef.current) return; // tamu/mode percobaan bukan sesi JWT
    clearTimeout(timer.current);
    await fetch("/api/auth/logout", { method: "POST" });
    apply(null);
    setNotice(EXPIRED_NOTICE);
    setMode("masuk");
    router.replace("/");
    router.refresh();
  }, [apply, router]);

  // Pasang alarm tepat saat JWT habis.
  const arm = useCallback(
    (exp: number) => {
      clearTimeout(timer.current);
      timer.current = setTimeout(expire, Math.min(Math.max(exp * 1000 - Date.now(), 0), MAX_TIMER));
    },
    [expire],
  );

  const check = useCallback(async () => {
    const r = await fetch("/api/auth/me");
    return r.ok ? ((await r.json()) as { username: string; exp: number }) : null;
  }, []);

  useEffect(() => {
    check().then((d) => {
      apply(d?.username ?? null);
      if (d) return arm(d.exp);
      // penjaga halaman mengarahkan ke /?masuk=1 (&expired=1) saat belum masuk
      const q = new URLSearchParams(location.search);
      if (q.has("masuk")) {
        if (q.has("expired")) setNotice(EXPIRED_NOTICE);
        setMode("masuk");
        history.replaceState(null, "", location.pathname);
      }
    });
    // timer bisa tertunda saat tab tidur: periksa lagi begitu tab aktif
    const onVisible = () => {
      if (document.visibilityState === "visible" && userRef.current) check().then((d) => (d ? arm(d.exp) : expire()));
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      document.removeEventListener("visibilitychange", onVisible);
      clearTimeout(timer.current);
    };
  }, [check, apply, arm, expire]);

  const onAuth = useCallback(
    (name: string) => {
      apply(name);
      setMode(null);
      setNotice("");
      check().then((d) => d && arm(d.exp));
      router.push("/dashboard");
      router.refresh();
    },
    [apply, arm, check, router],
  );

  const logout = useCallback(async () => {
    clearTimeout(timer.current);
    await fetch("/api/auth/logout", { method: "POST" });
    apply(null);
    router.push("/");
    router.refresh();
  }, [apply, router]);

  return (
    <AuthCtx.Provider value={{ user, openAuth: (m = "masuk") => setMode(m), logout, expire }}>
      {children}
      <AuthDialog mode={mode} notice={notice} onMode={setMode} onClose={() => { setMode(null); setNotice(""); }} onAuth={onAuth} />
    </AuthCtx.Provider>
  );
}
