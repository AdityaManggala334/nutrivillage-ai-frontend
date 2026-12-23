# 12 — Implementation Sequence

Tanggal: 2026-12-21T00:16:42

Urutan ini adalah rekomendasi teknis; **belum ada yang dijalankan**. Setiap fase hanya dimulai setelah approval eksplisit fase sebelumnya.

| Urutan | Fase | Aktivitas | Dependensi / gate |
|---:|---|---|---|
| 0 | Persetujuan & freeze | Review rencana, tetapkan baseline DB, minta izin, hentikan penulisan aplikasi saat maintenance (jangan lakukan sekarang) | Approval manusia; backup |
| 1 | Backup & checksum | Backup penuh DB, hash, uji restore ke salinan; simpan manifest final | Fase 0 |
| 2 | Legacy ID mapping | Buat/isi `ingredient_id_map` 73/73; siapkan `recipe_id_map` (legacy_recipe_id NULL untuk baru) | Fase 1; bukti `id_bahan_lama` |
| 3 | Schema & migrasi | Jalankan DDL additive + bdd nullable via migration script baru; validasi model | Fase 2; approval schema |
| 4 | ORM/service model | Ubah model ORM & repository; tidak mengubah formula | Fase 3; test unit |
| 5 | Importer baru | Implementasi `final_dataset_import` + dry-run report | Fase 4 |
| 6 | Dry-run | Jalankan preflight/dry-run pada salinan; 0 error; bandingkan laporan dengan baseline | Fase 5; DB tidak berubah |
| 7 | Import aktual | Apply transaksi batch final; migrasi mapping; hentikan jika error | Fase 6; approval import; backup |
| 8 | Validasi pasca-import | Row count, FK, NULL, multi-alergen, eligibility, history legacy, checksum | Fase 7 |
| 9 | Service/repository & safety gate | Baca field final; terapkan gate QUARANTINED/DISPLAY_ONLY/NOT_AVAILABLE/ESTIMATED/proxy/UNKNOWN | Fase 8 |
| 10 | Recommender/engine gate | Integrasi gate input/output pada recommender tanpa mengubah formula/bobot/sesi | Fase 9; regression formula |
| 11 | API & frontend | Kontrak response + label status/provenance/quality | Fase 10; smoke test |
| 12 | Regression & UAT | Regression formula/data, API smoke, frontend, backup/restore | Fase 11 |
| 13 | Go-live | Aktivasi final resmi; legacy tetap arsip; monitoring; rollback ready | Semua fase lulus |

**Catatan urutan:** legacy mapping ditempatkan sebelum schema agar FK/evidence siap; dry-run dan backup wajib sebelum import aktual; gate recommender sebelum frontend agar UI tidak menampilkan data yang belum lolos gate. Stage 5B.3.13 tidak menjalankan satu pun fase di atas.
