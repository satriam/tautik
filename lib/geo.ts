import { isIP } from "net";
import geoip from "geoip-country";

export const UNKNOWN_COUNTRY = "ZZ";
const CDN_HEADERS = ["cf-ipcountry", "x-vercel-ip-country", "cloudfront-viewer-country", "x-country-code"];

// Kode negara ISO-2 pengunjung, atau "ZZ" kalau tidak diketahui (mis. akses lokal).
// Urutan: header CDN/proxy (paling akurat), lalu pencarian IP lewat data GeoIP offline.
// Catatan: X-Forwarded-For bisa dipalsukan kalau tidak ada proxy tepercaya; hasilnya hanya statistik.
export function countryOf(h: Headers): string {
  for (const name of CDN_HEADERS) {
    const v = h.get(name)?.trim().toUpperCase();
    if (v && /^[A-Z]{2}$/.test(v) && v !== "XX" && v !== "T1") return v;
  }
  const ip = (h.get("x-forwarded-for")?.split(",")[0] ?? h.get("x-real-ip") ?? "").trim();
  // validasi dulu: input dari klien tidak boleh langsung masuk ke pustaka GeoIP
  if (ip.length > 45 || !isIP(ip)) return UNKNOWN_COUNTRY;
  return geoip.lookup(ip)?.country ?? UNKNOWN_COUNTRY;
}
