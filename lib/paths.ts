import path from "path";

// Hanya untuk berkas rahasia penanda sesi (data/secret.key). Data pengguna ada di PostgreSQL.
export const DATA_DIR = process.env.TAUTIK_DATA_DIR ?? path.join(/*turbopackIgnore: true*/ process.cwd(), "data");
