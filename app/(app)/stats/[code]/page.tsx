import { headers } from "next/headers";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import CopyButton from "@/components/atoms/CopyButton";
import StatCard from "@/components/atoms/StatCard";
import BarChart from "@/components/molecules/BarChart";
import Breakdown from "@/components/molecules/Breakdown";
import DeleteButton from "@/components/molecules/DeleteButton";
import { countryLabel, daily, tally, TZ } from "@/lib/stats";
import { requireUser } from "@/lib/session";
import { getLink, isExpired } from "@/lib/links";

export const metadata = { title: "Statistik · Tautik" };

const when = new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short", timeZone: TZ });
const dayFmt = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", timeZone: "UTC" });

export default function Stats({ params }: PageProps<"/stats/[code]">) {
  return (
    <Suspense fallback={<main className="wrap app"><p className="muted">Memuat…</p></main>}>
      <Body params={params} />
    </Suspense>
  );
}

async function Body({ params }: { params: PageProps<"/stats/[code]">["params"] }) {
  const { code } = await params;
  const owner = (await requireUser()).id;
  const link = await getLink(code, { kind: "user", id: owner });
  if (!link) notFound(); // milik orang lain sama dengan tidak ada

  const h = await headers();
  const origin = `${h.get("x-forwarded-proto") ?? "http"}://${h.get("host")}`;
  const hits = link.hits ?? [];
  const series = daily(hits, 14);
  const today = series.at(-1)!.n;
  const week = series.slice(-7).reduce((s, d) => s + d.n, 0);
  const best = series.reduce((m, d) => (d.n > m.n ? d : m), series[0]);
  const recent = [...hits].reverse().slice(0, 10);

  return (
      <main className="wrap app">
        <Link href="/workspace" className="back">← Kembali ke workspace</Link>

        <header className="s-head">
          <div className="info">
            <p className="eyebrow">STATISTIK TAUTAN</p>
            <h1 className="s-title">{origin.replace(/^https?:\/\//, "")}/{code}</h1>
            <a className="s-dest" href={link.url} target="_blank" rel="noreferrer">{link.url}</a>
            <p className="muted">
              Dibuat {when.format(new Date(link.createdAt))} ·{" "}
              {link.expiresAt
                ? isExpired(link)
                  ? <span className="gone">Kedaluwarsa {when.format(new Date(link.expiresAt))}</span>
                  : <>Berlaku sampai {when.format(new Date(link.expiresAt))}</>
                : "Tanpa batas waktu"}
            </p>
          </div>
          <div className="actions">
            <CopyButton path={`/${code}`} />
            <a className="btn secondary" href={`/api/qr/${code}?dl=1`} download>Unduh QR</a>
            <DeleteButton code={code} redirect="/workspace" />
          </div>
        </header>

        <div className="stats">
          <StatCard label="Total klik" value={link.clicks} />
          <StatCard label="Hari ini" value={today} />
          <StatCard label="7 hari terakhir" value={week} />
          <StatCard label="Hari terbaik" value={best.n > 0 ? dayFmt.format(new Date(`${best.day}T00:00:00Z`)) : "–"} hint={best.n > 0 ? `${best.n} klik` : "Belum ada klik"} />
        </div>

        <div className="split">
          <section className="panel">
            <div className="panel-head">
              <h2>Klik 14 hari terakhir</h2>
            </div>
            <BarChart data={series} />
          </section>
          <section className="panel qr-card">
            <div className="panel-head">
              <h2>Kode QR</h2>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element -- SVG dinamis dari API sendiri */}
            <img className="qr" src={`/api/qr/${code}`} alt={`Kode QR untuk /${code}`} width={200} height={200} />
          </section>
        </div>

        <div className="quad">
          <Breakdown title="Negara" rows={tally(hits.map((x) => countryLabel(x.country)))} />
          <Breakdown title="Perangkat" rows={tally(hits.map((x) => x.dev))} />
          <Breakdown title="Browser" rows={tally(hits.map((x) => x.br))} />
          <Breakdown title="Sumber" rows={tally(hits.map((x) => x.ref))} />
        </div>

        <section className="panel">
          <div className="panel-head">
            <h2>Klik terbaru</h2>
            <span className="badge">{recent.length}</span>
          </div>
          {recent.length === 0 ? (
            <p className="empty">Belum ada klik. Buka tautan pendeknya untuk mencoba.</p>
          ) : (
            <table className="table">
              <thead>
                <tr><th>Waktu</th><th>Negara</th><th>Sumber</th><th>Perangkat</th><th>Browser</th></tr>
              </thead>
              <tbody>
                {recent.map((x, i) => (
                  <tr key={i}>
                    <td>{when.format(new Date(x.t))}</td>
                    <td>{countryLabel(x.country)}</td>
                    <td>{x.ref}</td>
                    <td>{x.dev}</td>
                    <td>{x.br}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      </main>
  );
}
