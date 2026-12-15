import Link from "next/link";
import { Suspense } from "react";
import StatCard from "@/components/atoms/StatCard";
import BarChart from "@/components/molecules/BarChart";
import Breakdown from "@/components/molecules/Breakdown";
import { isExpired, listLinks } from "@/lib/links";
import { requireUser } from "@/lib/session";
import { countryLabel, daily, tally, TZ } from "@/lib/stats";

export const metadata = { title: "Dashboard · Tautik" };

const when = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: TZ });
const today = new Intl.DateTimeFormat("id-ID", { dateStyle: "full", timeZone: TZ });

export default function DashboardPage() {
  return (
    <Suspense fallback={<main className="wrap app"><p className="muted">Memuat…</p></main>}>
      <Body />
    </Suspense>
  );
}

async function Body() {
  const user = await requireUser();
  const id = user.id;

  const links = await listLinks({ kind: "user", id });
  const hits = links.flatMap((l) => (l.hits ?? []).map((h) => ({ ...h, code: l.code })));
  const series = daily(hits, 14);
  const expired = links.filter((l) => isExpired(l)).length;
  const clicks = links.reduce((n, l) => n + l.clicks, 0);
  const week = series.slice(-7).reduce((s, d) => s + d.n, 0);
  const top = [...links].sort((a, b) => b.clicks - a.clicks).slice(0, 5);
  const recent = [...hits].sort((a, b) => b.t - a.t).slice(0, 8);

  return (
    <main className="wrap app">
      <header className="page-head row-between">
        <div>
          <p className="eyebrow">{today.format().toUpperCase()}</p>
          <h1 className="page-title">Halo, @{user.username}</h1>
          <p className="muted">Ringkasan semua tautanmu selama 14 hari terakhir.</p>
        </div>
        <Link className="btn primary" href="/workspace">Buat tautan baru</Link>
      </header>

      {links.length === 0 ? (
        <section className="panel onboard">
          <h2>Mulai dengan tautan pertamamu</h2>
          <p className="muted">Belum ada tautan. Buka workspace, tempel URL panjang, dan statistik akan muncul di sini begitu ada yang mengklik.</p>
          <Link className="btn primary" href="/workspace">Buka workspace</Link>
        </section>
      ) : (
        <>
          <div className="stats">
            <StatCard label="Total tautan" value={links.length} hint={expired > 0 ? `${expired} kedaluwarsa` : "Semua aktif"} />
            <StatCard label="Total klik" value={clicks} hint={`${week} dalam 7 hari`} />
            <StatCard label="Klik hari ini" value={series.at(-1)!.n} />
            <StatCard label="Rata-rata per tautan" value={(clicks / links.length).toFixed(1)} hint="klik" />
          </div>

          <div className="split">
            <section className="panel">
              <div className="panel-head">
                <h2>Aktivitas 14 hari</h2>
                <span className="badge">Semua tautan</span>
              </div>
              <BarChart data={series} />
            </section>
            <Breakdown title="Sumber kunjungan" rows={tally(hits.map((h) => h.ref))} />
          </div>

          <div className="duo">
            <section className="panel small">
              <div className="panel-head slimhead">
                <h2>Tautan teratas</h2>
                <Link className="more" href="/workspace">Lihat semua</Link>
              </div>
              <ul className="mini">
                {top.map((l) => (
                  <li key={l.code}>
                    <div className="info">
                      <Link className="short" href={`/stats/${l.code}`}>/{l.code}</Link>
                      <div className="long" title={l.url}>{l.url}</div>
                    </div>
                    <span className="clicks">{l.clicks} klik</span>
                  </li>
                ))}
              </ul>
            </section>
            <section className="panel small">
              <div className="panel-head slimhead">
                <h2>Klik terbaru</h2>
              </div>
              {recent.length === 0 ? (
                <p className="empty tight">Belum ada klik dalam 14 hari terakhir.</p>
              ) : (
                <ul className="mini">
                  {recent.map((h, i) => (
                    <li key={i}>
                      <div className="info">
                        <Link className="short" href={`/stats/${h.code}`}>/{h.code}</Link>
                        <div className="long">{countryLabel(h.country)} · {h.ref} · {h.dev}</div>
                      </div>
                      <span className="clicks">{when.format(h.t)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>

          <div className="trio">
            <Breakdown title="Negara" rows={tally(hits.map((h) => countryLabel(h.country)))} />
            <Breakdown title="Perangkat" rows={tally(hits.map((h) => h.dev))} />
            <Breakdown title="Browser" rows={tally(hits.map((h) => h.br))} />
          </div>
        </>
      )}
    </main>
  );
}
