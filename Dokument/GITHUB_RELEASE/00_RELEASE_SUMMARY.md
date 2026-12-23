# 00 — Ringkasan Rilis GitHub

- **Repository:** https://github.com/AdityaManggala334/nutrivillage-ai-frontend
- **Branch:** `main` (diverifikasi dengan `git branch --show-current`)
- **Commit sinkronisasi:** `5e15f1d620b9d6558b537823b41e209d1b7bcee9`
- **Pesan commit:** `chore: synchronize latest NutriVillage AI development and database`
- **Waktu commit:** 2026-12-23 08:07:33 +0700
- **Waktu push:** 2026-12-23 08:08:17 +0700
- **Remote head terverifikasi setelah push:** `5e15f1d620b9d6558b537823b41e209d1b7bcee9`
- **Cakupan file commit sinkronisasi:** 770 file (716 ditambah, 54 diubah, 0 dihapus)

## Isi rilis

- **Frontend:** `web-next/` disinkronkan dari salinan kerja terbaru Stage 5B.3.23/5B.3.24, termasuk redesign kartu menu, detail menu ringkas, integrasi ImageKit, dan form jadwal meal planner.
- **Backend:** `backend/` ditambahkan lengkap dengan API, model, skema SQL, migration/import scripts, dan test; perbaikan route `HEAD /health` dan `/` dari commit remote backend juga dipertahankan.
- **Dataset:** `DatasetV2/NutriVillage_AI_Dataset_FINAL/` (CSV final + README + arsip deprecated).
- **Dokumentasi:** seluruh folder stage di `Dokument/` (tanpa log sementara, folder backups berisi DB mentah, dan tanpa database mentah).
- **Database:** salinan **sanitized** `Dokument/GITHUB_RELEASE/database_backup/nv_demo_sanitized_20261223.db` (SHA256 `d505d48779b4702e131cbd91efb648a385c7802c9f14168f188f7fe6da932038`) ikut diunggah. Backup mentah tetap lokal dan tidak diunggah.
- **Konfigurasi:** `.env.example` backend & frontend tersedia; seluruh file `.env`/`.env.local` tidak ikut. `README.md` ditambahkan untuk langkah reproduksi.

## Status singkat

| Area | Status |
|---|---|
| Backend | 651 passed, 1 failed (data-drift mode demo pada test kualitas bahan 60; dijelaskan di `07_TEST_RESULTS.md`) |
| Frontend | typecheck lulus, lint 0 error (14 warning lama), production build lulus |
| Database aktif | tidak diubah; integritas `ok`, FK bersih |
| Database rilis | sanitized, integritas `ok`, FK bersih, SHA256 terverifikasi |
| Dataset | 12 CSV final + README + 3 arsip deprecated terbaca; catatan `04c` hilang |
| Push | sukses tanpa force; commit laporan ini di-commit & di-push sebagai commit lanjutan pada branch `main` |

Laporan ini disusun sebelum commit laporan akhir; hash commit laporan lanjutan dapat dilihat dengan `git log -1 -- Dokument/GITHUB_RELEASE`.
