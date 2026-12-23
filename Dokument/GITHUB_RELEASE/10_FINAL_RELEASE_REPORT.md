# 10 — Laporan Final Rilis

## Identitas rilis

- **Repository URL:** https://github.com/AdityaManggala334/nutrivillage-ai-frontend
- **Branch tujuan:** `main`
- **Commit sinkronisasi:** `5e15f1d620b9d6558b537823b41e209d1b7bcee9`
- **Waktu commit:** 2026-12-23 08:07:33 +0700
- **Waktu push:** 2026-12-23 08:08:17 +0700
- **Pesan commit:** `chore: synchronize latest NutriVillage AI development and database`
- **Jumlah file berubah commit sinkronisasi:** 770 (716 baru, 54 diubah, 0 dihapus)
- **Commit laporan:** commit dokumentasi lanjutan pada folder ini, di-push ke `main` tanpa force.

## Status komponen

| Komponen | Status |
|---|---|
| Backend | Tersedia di `backend/`; test 651 passed, 1 failed karena data-drift mode demo |
| Frontend | Tersedia di `web-next/`; typecheck lulus, lint 0 error/14 warning, production build lulus |
| Database | Database aktif tidak diubah; salinan sanitized terverifikasi di `Dokument/GITHUB_RELEASE/database_backup/nv_demo_sanitized_20261223.db` |
| Migration | Script migrasi tersedia di `backend/scripts/`; tidak dijalankan ke database aktif |
| Dataset | `DatasetV2/NutriVillage_AI_Dataset_FINAL/` terunggah; 12 CSV + README + 3 arsip terbaca; `04c` yang disebut README hilang (temuan) |
| Dokumentasi | Seluruh dokumen stage + `GITHUB_RELEASE/` terunggah; logs/backups dikecualikan |
| Keamanan | `.env`/`.env.local` tidak terunggah; rahasia tidak terdeteksi; backup mentah tidak terunggah |

## Database

- **Lokasi backup lokal (mentah):** `/home/amputra/Downloads/Project Nutrivillage AI/NEW/Dokument/GITHUB_RELEASE/database_backup/nv_demo_raw_20261223.db`
- **SHA256 backup mentah:** `b0dec9bdc237d3f3aaa7c060b946d9f96791247da6d6ca63098061391f5ffdc0`
- **Database yang diunggah:** salinan sanitized `nv_demo_sanitized_20261223.db`
- **SHA256 database terunggah:** `d505d48779b4702e131cbd91efb648a385c7802c9f14168f188f7fe6da932038`
- **Verifikasi DB:** integritas `ok`, FK 0 pelanggaran, 51 tabel, 177 resep, 146 bahan, 147 harga approved, 138 harga siap santap, 8 user; PII & refresh token sudah dibersihkan.

## Masalah yang belum terselesaikan (terdokumentasi)

1. **Test backend gagal 1:** `test_kualitas_bahan_60_memuat_status_dari_backend` gagal karena database aktif sudah dimodifikasi mode demo (bahan 75 punya harga approved); bukan regresi kode dan belum diubah.
2. **Dataset:** README final menyebut `04c_katalog_hidangan_final.csv` tetapi file tidak ada di folder dataset; dataset tidak diubah tanpa persetujuan.
3. **Snapshot skema:** `backend/db/schema.sql` berisi 35 `CREATE TABLE` sedangkan database SQLite aktif 51 tabel; snapshot tidak disinkronkan dalam rilis ini.
4. **Repository backend terpisah:** remote `nutrivillage-ai-backend` tidak di-push dalam tugas ini karena target hanya `nutrivillage-ai-frontend`; kode backend terbaru sudah disertakan di folder `backend/` repository target.

## Pembaruan lanjutan — penghapusan data mock

- `seed_catalog.py` (katalog mock aplikasi web: resep/bahan/harga/contoh konten) dihapus dari folder `backend/` pada kedua repository.
- Data acuan wajib (3 wilayah + 4 bobot SAW) dipindah ke `app/db/seed_reference.py` agar `scripts/init_db.py` tetap berfungsi tanpa katalog mock.
- `SEED_CONTENT` dihapus dari konfigurasi/env contoh; data katalog diisi lewat script import dataset final.
- Fixture test (`tests/fixtures/saw_baseline.json`, `saw_golden.json`) tetap disertakan karena merupakan bagian suite pengujian, bukan data runtime aplikasi.

### Pembaruan TiDB Cloud & skema

- `backend/db/schema.sql` diregenerasi dari model menjadi 51 tabel.
- Tujuh kolom teks dataset diperlebar agar cocok dengan nilai CSV di MySQL/TiDB: `recipes.status_kualitas_resep_final`, `recipes.yield_status`, `final_ingredient_attributes.status_kondisi_kandidat`, `final_ingredient_attributes.status_satuan`, `final_ingredient_attributes.status_lokal`, `local_production_records.mapping_status`, `allergen_final_evidence.component_status`.
- TiDB Cloud berhasil dimigrasikan additive ke 51 tabel + diimpor dataset final (73 bahan, 120 resep, 625 relasi resep, 1.314 status gizi, 73 harga, 79 bukti alergen, 74 bukti musim, 10 produksi lokal) dan data harga pasar (105 harga bahan, 7 vendor, 138 menu, 138 observasi). Data lama (24 user, 57 resep, 88 bahan, 29 meal plan, 68 rekomendasi) dipertahankan; backup pra-migrasi disimpan lokal dan tidak diunggah.
- Status kelayakan resep final di TiDB mengikuti dataset asli (109 QUARANTINED, 8 DISPLAY_ONLY, 3 DEVELOPMENT_CALCULATION); mode `DEMO_FORCE_VERIFY_5B324` tidak dijalankan di TiDB Cloud.
