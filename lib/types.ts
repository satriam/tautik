export type Hit = { t: number; ref: string; dev: string; br: string; country: string };
export type Link = { code: string; url: string; clicks: number; createdAt: string; expiresAt: string | null; hits?: Hit[] };
// Akun tersimpan di database PostgreSQL; trial hanya di memori (lihat trial.ts).
export type Owner = { kind: "user"; id: string } | { kind: "trial"; token: string };
