// Masa berlaku tautan yang bisa dipilih. null = tanpa batas.
export const DURATIONS = {
  never: { label: "Berlaku selamanya", ms: null },
  "1h": { label: "Berlaku 1 jam", ms: 3600e3 },
  "1d": { label: "Berlaku 1 hari", ms: 864e5 },
  "7d": { label: "Berlaku 7 hari", ms: 7 * 864e5 },
  "30d": { label: "Berlaku 30 hari", ms: 30 * 864e5 },
} as const;

export type DurationKey = keyof typeof DURATIONS;
export const isDurationKey = (k: unknown): k is DurationKey => typeof k === "string" && Object.hasOwn(DURATIONS, k);
