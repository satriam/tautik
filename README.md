<div align="center">

<img src="docs/logo.svg" alt="Logo Tautik" width="88" height="88" />

# Tautik

**Tautan panjang, jadi pendek.**<br />
Pemendek URL dengan kode QR, statistik klik per negara, masa berlaku, dan dashboard pribadi.

[![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql&logoColor=white)](https://www.postgresql.org)
[![Auth](https://img.shields.io/badge/auth-JWT%20HS256-5E6AD2)](#keamanan)
[![Lisensi](https://img.shields.io/badge/lisensi-MIT-27A644)](LICENSE)

[Fitur](#fitur) · [Tampilan](#tampilan) · [Mulai cepat](#mulai-cepat) · [Konfigurasi](#konfigurasi) · [Arsitektur](#arsitektur) · [API](#api) · [Keamanan](#keamanan) · [Tes](#tes)

![Beranda Tautik](docs/screenshots/beranda.png)

</div>

---

## Fitur

| | |
|---|---|
| **Pemendek instan** | Tempel URL, dapat tautan pendek. Redirect `307` yang mencatat setiap klik. |
| **Kode QR** | Tiap tautan punya QR (SVG) yang bisa dipindai atau diunduh. |
| **Masa berlaku** | Pilih 1 jam, 1 hari, 7 hari, 30 hari, atau selamanya. Setelah lewat, tautan menjawab `410 Gone`. |
| **Statistik per tautan** | Grafik 14 hari, hari terbaik, 10 klik terbaru, serta rincian **negara**, perangkat, browser, dan sumber kunjungan. |
| **Dashboard dan workspace** | Ringkasan semua tautan, lalu workspace untuk membuat, mencari, memfilter, dan menghapus. |
| **Mode percobaan** | Langsung pakai tanpa akun. Tautan hanya di memori dan hilang saat halaman dimuat ulang. |
| **Akun pribadi** | Daftar dan masuk lewat dialog. Setiap pengguna hanya melihat tautannya sendiri. |
| **Sesi JWT** | Token HS256 dengan masa berlaku. Saat habis, pengguna otomatis keluar. |

### Mode percobaan dan akun

| | Mode percobaan | Akun |
|---|---|---|
| Penyimpanan | Memori server | PostgreSQL |
| Bertahan setelah refresh | Tidak, sesi baru tiap halaman dimuat | Ya |
| Batas tautan | 10, hilang setelah 30 menit tidak aktif | Tanpa batas |
| Statistik, dashboard, workspace | QR, salin, hapus saja | Lengkap |

## Tampilan

<table>
  <tr>
    <td width="50%"><b>Daftar atau masuk lewat dialog</b><br /><img src="docs/screenshots/dialog-daftar.png" alt="Dialog daftar" /></td>
    <td width="50%"><b>Workspace: buat dan kelola tautan</b><br /><img src="docs/screenshots/workspace.png" alt="Workspace" /></td>
  </tr>
  <tr>
    <td width="50%"><b>Dashboard</b><br /><img src="docs/screenshots/dashboard.png" alt="Dashboard" /></td>
    <td width="50%"><b>Statistik per tautan, lengkap dengan negara</b><br /><img src="docs/screenshots/statistik.png" alt="Halaman statistik" /></td>
  </tr>
</table>

> Data pada tangkapan layar adalah data contoh.

## Mulai cepat

**Prasyarat:** Node.js 22.9 atau lebih baru, dan PostgreSQL 14 atau lebih baru (Docker memudahkan).

```bash
# 1. Database PostgreSQL (lewati kalau sudah punya)
docker run -d --name tautik-db \
  -e POSTGRES_USER=tautik -e POSTGRES_PASSWORD=ganti-saya -e POSTGRES_DB=tautik \
  -p 5433:5432 postgres:16-alpine

# 2. Dependensi dan konfigurasi
npm install
cp .env.example .env.local
#   lalu isi DATABASE_URL, mis. postgres://tautik:ganti-saya@127.0.0.1:5433/tautik

# 3. Jalankan
npm run dev          # http://localhost:3000
```

Tabel dibuat otomatis saat aplikasi pertama kali berjalan. Klik **Daftar gratis** di pojok kanan atas untuk membuat akun pertama.

<details>
<summary><b>Skrip npm</b></summary>

| Perintah | Fungsi |
|---|---|
| `npm run dev` | Server pengembangan |
| `npm run build` | Build produksi |
| `npm start` | Jalankan hasil build |
| `npm run lint` | ESLint |
| `npm test` | Tes (`node:test`), membaca `.env.local` |

</details>

## Konfigurasi

Semua lewat variabel lingkungan (`.env.local`).

| Variabel | Wajib | Keterangan |
|---|---|---|
| `DATABASE_URL` | ya | Koneksi PostgreSQL, mis. `postgres://user:sandi@host:5432/tautik` (tambah `?sslmode=require` untuk database cloud) |
| `TAUTIK_SECRET` | di hosting | Kunci penanda JWT, minimal 32 karakter. Kosong = dibuat otomatis di `data/secret.key` (hanya jalan kalau folder bisa ditulis, jadi **wajib** di Vercel) |
| `TAUTIK_SESSION_SECONDS` | tidak | Masa berlaku sesi dalam detik. Bawaan `604800` (7 hari) |
| `TAUTIK_TZ` | tidak | Zona waktu grafik harian. Bawaan `Asia/Jakarta` |
| `TAUTIK_DATA_DIR` | tidak | Folder untuk `secret.key`. Bawaan `./data` |
| `TAUTIK_DB_POOL` | tidak | Jumlah koneksi database per proses. Bawaan 10, atau 1 di Vercel |

## Deploy ke Vercel

Vercel tidak bisa menjangkau Postgres lokal (`127.0.0.1`) dan sistem berkasnya baca-saja, jadi dua hal ini wajib diatur di **Settings → Environment Variables**:

| Variabel | Isi |
|---|---|
| `DATABASE_URL` | PostgreSQL yang bisa diakses dari internet (mis. Neon, Supabase, Railway) dengan SSL: `postgres://user:sandi@host/db?sslmode=require` |
| `TAUTIK_SECRET` | Kunci JWT acak, minimal 32 karakter: `openssl rand -hex 32` |

Setelah deploy, buka `/api/health` untuk memeriksa konfigurasi tanpa membuka log. Isinya hanya status (`diatur`, `KOSONG`, `terhubung`, `GAGAL TERHUBUNG`), tidak ada nilai rahasia. Jawaban `500` pada `POST /api/links` atau saat daftar hampir selalu berarti salah satu variabel di atas kosong atau tidak terjangkau.

> Mode percobaan menyimpan tautan di memori satu instance. Di serverless, permintaan bisa dilayani instance berbeda, jadi tautan percobaan bisa hilang lebih cepat. Akun (PostgreSQL) tidak terpengaruh.

## Arsitektur

```mermaid
flowchart LR
  B([Browser]) -->|halaman, API| N["Next.js 16<br/>App Router"]
  V([Pengunjung tautan pendek]) -->|GET /kode| N
  N -->|akun, tautan, klik| P[(PostgreSQL)]
  N -->|mode percobaan| M[(Memori server<br/>hilang saat refresh)]
  N -.->|IP ke negara| G[GeoIP offline]
  N -->|sesi| J{{JWT HS256<br/>cookie httpOnly}}
```

<details>
<summary><b>Struktur folder</b></summary>

```text
app/
  page.tsx                 Beranda (mode percobaan)
  (app)/                   Halaman khusus akun, dijaga layout
    dashboard/             Ringkasan semua tautan
    workspace/             Buat dan kelola tautan
    stats/[code]/          Statistik satu tautan
  [code]/route.ts          Redirect publik + pencatatan klik
  api/                     auth, links, qr, trial
components/                Desain atomik: atoms, molecules, organisms, providers, hooks
lib/
  auth.ts                  scrypt + JWT (jose)
  session.ts               Pengguna dari cookie, penjaga halaman
  links.ts  users.ts       Akses data PostgreSQL
  trial.ts                 Penyimpanan memori mode percobaan
  geo.ts  stats.ts         Negara pengunjung dan agregasi statistik
tests/                     Tes node:test
docs/                      Logo dan tangkapan layar
```

</details>

## API

| Metode | Rute | Keterangan |
|---|---|---|
| `GET` | `/:kode` | Redirect `307`, `410` kalau kedaluwarsa, `404` kalau tidak ada. Publik |
| `POST` | `/api/links` | Buat tautan. Isi `{ "url", "duration" }`, durasi: `never`, `1h`, `1d`, `7d`, `30d` |
| `GET` | `/api/links` | Daftar tautan milik sesi |
| `DELETE` | `/api/links/:kode` | Hapus tautan milik sendiri |
| `GET` | `/api/qr/:kode` | QR (SVG). Tambah `?dl=1` untuk mengunduh |
| `POST` | `/api/auth/register` `login` `logout` | Akun dan sesi |
| `GET` | `/api/auth/me` | Pengguna saat ini dan waktu habis JWT |
| `POST` | `/api/trial/start` | Mulai sesi percobaan baru |
| `GET` | `/api/health` | Status konfigurasi dan koneksi database (tanpa nilai rahasia) |

## Keamanan

- **Isolasi pengguna.** Daftar, statistik, QR, dan hapus selalu memfilter pemilik. Tautan milik orang lain diperlakukan seperti tidak ada (`404`).
- **JWT.** HS256 dengan `iss`, `sub`, `exp`. Algoritma `none`, tanda tangan salah, atau klaim yang diubah ditolak. Cookie `httpOnly`, `SameSite=Lax`, dan `Secure` di HTTPS.
- **Kata sandi.** Di-hash dengan scrypt dan salt acak. Login tidak membocorkan apakah nama pengguna ada.
- **Validasi URL.** Hanya `http` dan `https`, maksimal 2048 karakter, tanpa nama pengguna atau kata sandi, dan bukan alamat Tautik sendiri.
- **Batas permintaan.** Pembuatan tautan, hapus, login, dan mode percobaan dibatasi per IP.
- **Kueri berparameter.** Semua akses database memakai parameter, tanpa string SQL rakitan.

<details>
<summary><b>Batasan yang perlu diketahui</b></summary>

- Batas permintaan disimpan di memori satu proses. Untuk banyak instance, pindahkan ke Redis.
- Mode percobaan hidup di memori server, jadi hilang saat server restart dan tidak dibagi antar instance.
- JWT tidak bisa dicabut sebelum waktunya. Keluar hanya menghapus cookie di browser itu.
- Negara pengunjung berasal dari header CDN atau `X-Forwarded-For`. Tanpa proxy tepercaya, header itu bisa dipalsukan, jadi anggap sebagai statistik.
- `npm audit` melaporkan celah pada `ip-address` (dependensi `geoip-country`). IP dari klien divalidasi dengan `net.isIP` dan dibatasi panjangnya sebelum dicari.
- Belum ada ganti kata sandi, hapus akun, atau pemulihan akun.

</details>

## Tes

```bash
npm test
```

Tes yang memakai database berjalan di skema PostgreSQL sementara yang dibuang setelah selesai, jadi data aslimu aman. Tanpa `DATABASE_URL`, tes database dilewati. Cakupan: validasi URL, JWT (kedaluwarsa, dipalsukan, `alg: none`), isolasi antar pengguna, mode percobaan, negara, durasi, dan kedaluwarsa tautan.

## Desain

Tampilan mengikuti sistem desain Linear dari [awesome-design-md](https://github.com/VoltAgent/awesome-design-md) (lihat [`DESIGN.md`](DESIGN.md)): kanvas gelap, tangga permukaan, garis tipis, dan satu aksen lavender. Latar diberi cahaya lembut dan titik halus.

## Lisensi

[MIT](LICENSE).
