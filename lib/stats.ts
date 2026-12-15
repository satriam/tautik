export const TZ = process.env.TAUTIK_TZ ?? "Asia/Jakarta";
const fmt = new Intl.DateTimeFormat("en-CA", { timeZone: TZ }); // YYYY-MM-DD

export const dayKey = (t: number) => fmt.format(t);

// Klik per hari untuk `days` hari terakhir (hari ini di paling kanan).
// shortcut: dihitung dari `hits` yang dibatasi 2000 per tautan, jadi tautan sangat ramai bisa terhitung kurang.
export function daily(hits: { t: number }[], days = 14, now = Date.now()) {
  const keys = Array.from({ length: days }, (_, i) => dayKey(now - (days - 1 - i) * 864e5));
  const count = new Map(keys.map((k) => [k, 0]));
  for (const h of hits) {
    const k = dayKey(h.t);
    if (count.has(k)) count.set(k, count.get(k)! + 1);
  }
  return keys.map((day) => ({ day, n: count.get(day)! }));
}

export function tally(values: string[]) {
  const m = new Map<string, number>();
  for (const v of values) m.set(v, (m.get(v) ?? 0) + 1);
  return [...m].map(([label, n]) => ({ label, n })).sort((a, b) => b.n - a.n);
}

export function parseUA(ua = "") {
  const dev = /bot|crawl|spider|preview|slurp|facebookexternalhit|whatsapp|telegram/i.test(ua)
    ? "Bot"
    : /ipad|tablet/i.test(ua)
      ? "Tablet"
      : /mobi|android|iphone/i.test(ua)
        ? "Ponsel"
        : "Desktop";
  const br = /edg\//i.test(ua)
    ? "Edge"
    : /opr\/|opera/i.test(ua)
      ? "Opera"
      : /firefox|fxios/i.test(ua)
        ? "Firefox"
        : /chrome|crios/i.test(ua)
          ? "Chrome"
          : /safari/i.test(ua)
            ? "Safari"
            : "Lainnya";
  return { dev, br };
}

export function refHost(referer: string | null) {
  try {
    return new URL(referer ?? "").hostname.replace(/^www\./, "");
  } catch {
    return "Langsung";
  }
}

const regionNames = new Intl.DisplayNames(["id"], { type: "region" });

// "ID" -> "🇮🇩 Indonesia"; "ZZ" atau kode tak dikenal -> "🌐 Tidak diketahui".
export function countryLabel(code: string) {
  if (!/^[A-Z]{2}$/.test(code) || code === "ZZ") return "🌐 Tidak diketahui";
  const flag = String.fromCodePoint(...[...code].map((c) => 127397 + c.charCodeAt(0)));
  let name: string | undefined;
  try {
    name = regionNames.of(code);
  } catch {
    // kode bukan wilayah valid
  }
  return name && name !== code ? `${flag} ${name}` : "🌐 Tidak diketahui";
}
