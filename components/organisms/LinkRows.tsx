"use client";

import Link from "next/link";
import CopyButton from "../atoms/CopyButton";
import type { Row } from "../hooks/useLinks";
import DeleteButton from "../molecules/DeleteButton";
import Sparkline from "../molecules/Sparkline";

const host = (u: string) => {
  try {
    return new URL(u).hostname.replace(/^www\./, "");
  } catch {
    return u;
  }
};
const date = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short" });
const stamp = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

function Meta({ l }: { l: Row }) {
  const made = `Dibuat ${date.format(new Date(l.createdAt))}`;
  if (!l.expiresAt) return <div className="meta">{made} · Tanpa batas waktu</div>;
  const end = stamp.format(new Date(l.expiresAt));
  return l.expired ? (
    <div className="meta gone">{made} · Kedaluwarsa {end}</div>
  ) : (
    <div className="meta">{made} · Berlaku sampai {end}</div>
  );
}

export default function LinkRows({
  links,
  fresh,
  canStats,
  onChanged,
  onQr,
}: {
  links: Row[];
  fresh?: string;
  canStats: boolean;
  onChanged: () => void;
  onQr: (code: string) => void;
}) {
  return (
    <ul className="rows">
      {links.map((l) => (
        <li key={l.code} className={`${l.code === fresh ? "new" : ""} ${l.expired ? "expired" : ""}`}>
          <span className="tile" aria-hidden>{host(l.url)[0]?.toUpperCase()}</span>
          <div className="info">
            <a className="short" href={`/${l.code}`} target="_blank" rel="noreferrer">/{l.code}</a>
            <div className="long" title={l.url}>{l.url}</div>
            <Meta l={l} />
          </div>
          <Sparkline values={l.daily} />
          <span className="clicks">{l.clicks} klik</span>
          <div className="actions">
            <CopyButton path={`/${l.code}`} />
            <button className="secondary" onClick={() => onQr(l.code)}>QR</button>
            {canStats && <Link className="btn secondary" href={`/stats/${l.code}`}>Statistik</Link>}
            <DeleteButton code={l.code} onDeleted={onChanged} />
          </div>
        </li>
      ))}
    </ul>
  );
}
