"use client";

import { useCallback, useEffect, useState } from "react";

export type Row = { code: string; url: string; clicks: number; createdAt: string; expiresAt: string | null; expired: boolean; daily: number[] };
type Data = { days: string[]; links: Row[] };
const EMPTY: Data = { days: [], links: [] };

// Memuat tautan milik sesi saat ini (akun atau percobaan). `unauthorized` true kalau sesi tidak ada/berakhir.
export function useLinks(enabled: boolean) {
  const [data, setData] = useState<Data>(EMPTY);
  const [loaded, setLoaded] = useState(false);
  const [unauthorized, setUnauthorized] = useState(false);

  const load = useCallback(
    () =>
      fetch("/api/links")
        .then((r) => {
          setUnauthorized(r.status === 401);
          return r.ok ? r.json() : EMPTY;
        })
        .then((d) => {
          setData(d);
          setLoaded(true);
        }),
    [],
  );

  useEffect(() => {
    if (enabled) load();
  }, [enabled, load]);

  return { links: data.links, days: data.days, loaded, unauthorized, load };
}
