# NutriVillage AI — Frontend (Next.js 15)

Frontend aplikasi NutriVillage AI berbasis Next.js App Router. Semua data
(autentikasi, profil keluarga, resep, rekomendasi SAW, riwayat, rencana menu,
daftar belanja, sekolah/SPPG, harga, dan admin) diambil dari backend FastAPI
lewat Route Handler server-side; tidak ada mock API atau store in-memory di
aplikasi ini.

Backend: <https://github.com/AdityaManggala334/nutrivillage-ai-backend>

## Teknologi

- Next.js 15.5 (App Router, Turbopack), React 19
- TypeScript strict, Zod, TanStack Query v5, Zustand
- Tailwind CSS v4, Radix UI, lucide-react
- Cookie sesi `HttpOnly` + CSRF token (`nv_csrf` / header `X-CSRF-Token`)

## Menjalankan

Prasyarat: Node.js 22+, backend berjalan di `http://127.0.0.1:8000`.

```bash
cd web-next
cp .env.example .env.local
npm install
npm run dev
```

Buka `http://localhost:3000`.

Isi `.env.local`:

```env
JWT_SECRET=nutrivillage-dev-secret-change-me   # harus sama dengan backend
API_BASE_URL=http://127.0.0.1:8000
API_PREFIX=/api/v1
```

Opsional (fitur Google OAuth dan unggah gambar menu):

```env
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
IMAGEKIT_PRIVATE_KEY=
IMAGEKIT_URL_ENDPOINT=
IMAGEKIT_PUBLIC_KEY=
```

## Skrip

| Perintah | Keterangan |
| --- | --- |
| `npm run dev` | Server pengembangan (Turbopack) |
| `npm run build` | Build produksi |
| `npm start` | Jalankan hasil build |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` |

## Akun

Tidak ada akun demo yang dibuat otomatis. Pengguna mendaftar lewat `/register`.
Admin awal dibuat di backend lewat env `BOOTSTRAP_ADMIN_EMAIL`,
`BOOTSTRAP_ADMIN_PASSWORD`, dan `BOOTSTRAP_ADMIN_NAME` saat `scripts/init_db.py`
dijalankan.

## Peran & Area

| Peran | Area utama |
| --- | --- |
| `user` | Dasbor keluarga, Jelajahi, Perencana Makan, Daftar Belanja, Riwayat, Profil |
| `petugas_sppg` | Dasbor SPPG, sekolah & kelompok penerima, rekomendasi dan rencana menu SPPG |
| `petugas_lapangan` | Survei harga lapangan |
| `admin` | Master data, harga, verifikasi harga, pengguna, monitoring |

## Keamanan

- Route `/api/*` mutasi (`POST/PUT/PATCH/DELETE`) mewajibkan header
  `X-CSRF-Token` yang cocok dengan cookie `nv_csrf`, dan menolak `Origin`
  lintas situs. Backend memvalidasi token CSRF bertanda tangan JWT pada semua
  endpoint mutasi.
- Cookie sesi `HttpOnly`, `SameSite=Lax`; token backend tidak pernah dikirim
  langsung ke browser.
- Header keamanan diatur di `next.config.ts` (CSP, HSTS, X-Frame-Options,
  X-Content-Type-Options, Referrer-Policy, Permissions-Policy).
- Catatan: CSP masih mengizinkan `unsafe-inline` dan `unsafe-eval` pada script
  agar kompatibel dengan mode pengembangan Next.js; pertimbangkan nonce/hash
  untuk produksi. Pembatasan laju permintaan ada di backend dan masih
  in-memory per instance.

## Struktur singkat

```
src/app/                 # halaman App Router + Route Handler proxy backend
src/components/          # komponen UI per area (family, sppg, admin, lapangan)
src/server/              # hanya server: auth, backend-api, http, cookies
src/lib/                 # api-client, constants, utils
src/schemas/             # skema Zod
src/middleware.ts        # proteksi rute + pemeriksaan CSRF/Origin
```
