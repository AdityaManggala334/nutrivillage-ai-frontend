# NutriVillage AI — Release Terbaru

Repository ini memuat kode aplikasi, dataset final, dokumentasi stage, dan salinan database development yang sudah disanitasi untuk reproduksi lokal.

## Struktur

| Lokasi | Isi |
|---|---|
| `web-next/` | Frontend aktif (Next.js App Router) |
| `backend/` | Backend FastAPI, skema SQL, migration/import scripts, dan test |
| `DatasetV2/NutriVillage_AI_Dataset_FINAL/` | Dataset final kanonik (CSV + README) |
| `Dokument/` | Laporan seluruh stage, termasuk `IMPLEMENTATION_5B323_*`, `IMPLEMENTATION_5B324_*`, dan `GITHUB_RELEASE/` |
| `Dokument/GITHUB_RELEASE/database_backup/` | Backup database development **sanitized** + SHA256 + metadata + daftar tabel |
| `src/`, `SETUP.md` | Aplikasi Vite lama yang masih dipertahankan; bukan aplikasi utama |

Catatan: backup database mentah (mengandung data pengguna uji) **tidak** diunggah ke repository; backup mentah disimpan lokal dan tercatat di laporan release.

## Menjalankan Database Development

Database rilis yang tersedia: `Dokument/GITHUB_RELEASE/database_backup/nv_demo_sanitized_20261223.db` (SQLite, 51 tabel, integritas `ok`).

```bash
# opsional: verifikasi checksum
sha256sum Dokument/GITHUB_RELEASE/database_backup/nv_demo_sanitized_20261223.db
```

Database ini tetap memuat data development Stage 5B.3.23/5B.3.24 (120 resep eligible, 147 harga approved, harga pasar, dsb.). Data pribadi pengguna uji telah dinetralkan dan seluruh refresh token dihapus; database aktif lokal tidak diubah.

## Menjalankan Backend

```bash
python3 -m venv backend/.venv
source backend/.venv/bin/activate
pip install -r backend/requirements.txt

cp backend/.env.example backend/.env
# Set DATABASE_URL ke path absolut salinan sanitized, contoh:
# DATABASE_URL=sqlite:////home/amputra/Downloads/Project Nutrivillage%20AI/nutrivillage-ai-frontend/Dokument/GITHUB_RELEASE/database_backup/nv_demo_sanitized_20261223.db
# (lebih aman: letakkan salinan DB di path tanpa spasi)

cd backend
uvicorn app.main:app --host 127.0.0.1 --port 8000
```

Jalankan `uvicorn` dari direktori `backend/` karena `.env` dibaca relatif terhadap working directory. Untuk MySQL lokal, gunakan default `.env.example` dan jalankan `docker compose up -d` dari `backend/`. Jangan set `RESET_DATA=1` pada database yang ingin dipertahankan.

## Menjalankan Frontend

```bash
cd web-next
npm ci
cp .env.example .env.local
# samakan JWT_SECRET dengan backend/.env
npm run dev
```

Buka `http://127.0.0.1:3000`. Akun demo yang didokumentasikan: `keluarga@nutrivillage.id` / `nutrivillage`, `sppg@nutrivillage.id` / `sppg12345`, `admin@nutrivillage.id` / `admin12345`.

## Validasi

```bash
cd backend && .venv/bin/python -m pytest -q
cd ../web-next && npm run typecheck && npm run lint && npm run build
```

Status pengujian rilis terakhir dan caveat diketahui didokumentasikan di `Dokument/GITHUB_RELEASE/07_TEST_RESULTS.md`.
