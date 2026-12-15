// Data contoh statis untuk bagian pratinjau di halaman depan (bukan data pengguna).
export const sampleDays = [3, 5, 4, 8, 6, 12, 9, 7, 15, 11, 18, 14, 22, 27].map((n, i) => ({
  day: `2026-12-${String(i + 2).padStart(2, "0")}`,
  n,
}));

export const sampleDevice = [
  { label: "Ponsel", n: 62 },
  { label: "Desktop", n: 31 },
  { label: "Tablet", n: 7 },
];
export const sampleBrowser = [
  { label: "Chrome", n: 54 },
  { label: "Safari", n: 28 },
  { label: "Firefox", n: 12 },
  { label: "Edge", n: 6 },
];
export const sampleSource = [
  { label: "Langsung", n: 40 },
  { label: "instagram.com", n: 33 },
  { label: "google.com", n: 18 },
  { label: "t.co", n: 9 },
];
export const sampleCountry = [
  { label: "🇮🇩 Indonesia", n: 71 },
  { label: "🇲🇾 Malaysia", n: 12 },
  { label: "🇸🇬 Singapura", n: 9 },
  { label: "🇺🇸 Amerika Serikat", n: 8 },
];
