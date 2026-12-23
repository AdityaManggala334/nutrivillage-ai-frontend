# 14 — Prompt Usulan untuk Stage 5B.3.14 (Belum Dijalankan)

Tanggal rancangan: 2026-12-21T00:16:42

## Tujuan
Implementasikan rancangan Stage 5B.3.13 secara terkontrol: schema/ORM additive, importer dataset final, mapping ID legacy, safety gate, API/frontend response, backup/rollback, dan validasi pasca-import. **Stage 5B.3.14 hanya boleh dimulai setelah prompt ini disetujui manusia secara eksplisit.**

## Sumber wajib
- `DatasetV2/NutriVillage_AI_Dataset_FINAL/` (jangan ubah)
- `Dokument/AUDIT_5B312_RUNTIME_COMPATIBILITY/` (18 file)
- `Dokument/PLAN_5B313_DATABASE_INTEGRATION/` (17 file)
- Backend: `app/models/*`, `app/services/dataset_import.py`, `engine_data.py`, `recommender.py`, `nutrition_core.py`, `data_quality.py`, `scripts/import_nutrivillage_dataset.py`, `scripts/migrate_p1..p4`.
- Frontend: `web-next/src/components/recipe-detail.tsx`, `sppg-menu-detail.tsx`, `schemas/quality.ts`, API client.

## Larangan yang wajib dipertahankan
1. Jangan mengubah dataset final/asli, database baseline tanpa backup/approval, atau menjalankan reset/seed.
2. Jangan mengubah formula SAW/ANDIL/GGL/biaya, bobot SAW 40/30/15/15 dll, alokasi sesi 0.20/0.10/0.35/0.10/0.25, aturan rekomendasi/ranking.
3. Jangan merging BP0045/BP0070; jangan mapping ID spekulatif; jangan remap history legacy.
4. Jangan mengubah NULL menjadi 0; jangan menampilkan ESTIMATED/UNVERIFIED sebagai VERIFIED; jangan menganggap NO_KNOWN_ALLERGEN bebas; jangan mengubah cross-contact UNKNOWN menjadi aman.
5. Jangan mengimpor 04b/arsip sebagai data aktif; jangan menjalankan import tanpa dry-run dan backup/rollback.
6. Jangan commit Git.

## Tugas implementasi (urutan)
1. Tanyakan/terima approval baseline & buat backup penuh + checksum + uji restore ke salinan.
2. Buat migration additive (kolom/tabel/index; bdd_percent nullable; mapping tables; nutrition_attribute_status; allergen_final_evidence; seasonal_evidence; dataset_import_batches) dan update ORM sesuai `03_DATABASE_SCHEMA_DESIGN.md`/`04_ORM_CHANGE_PLAN.md`.
3. Buat importer baru `final_dataset_import` sesuai `05_IMPORTER_ARCHITECTURE.md`: preflight, dry-run tanpa tulis, multi-alergen 07+07b, NULL/status/eligibility, harga/wilayah, lokal/musiman, resep B/C/D/direct; tolak 04b/arsip.
4. Isi mapping `ingredient_id_map` dari `id_bahan_lama` (73/73) dan `recipe_id_map` final baru; jangan mengubah baris legacy.
5. Implementasikan safety gate backend sesuai `07_DATA_ELIGIBILITY_AND_SAFETY_GATE.md`; jangan ubah formula; gate di service/recommender adalah sumber kebenaran.
6. Sesuaikan API/frontend sesuai `08_API_AND_FRONTEND_CHANGE_PLAN.md`; pertahankan backward compatibility.
7. Jalankan test `10_IMPORT_VALIDATION_TEST_PLAN.md` dan `11_REGRESSION_TEST_PLAN.md` pada salinan terlebih dahulu; import aktual hanya setelah dry-run lulus dan approval.
8. Buat laporan implementasi, hash before/after, hasil test, dan STOP condition.

## Kriteria selesai
- 73 bahan/120 menu/625 komponen/73 gizi/1.314 atribut/73 harga/10 lokal/74 musiman/73 alergen/79 komponenCAN masuk sesuai mapping; 0 orphan; NULL/status/eligibility/multi-alergen terjaga; history legacy utuh; formula tidak berubah; backup/rollback terbukti; tidak ada pelanggaran aturan.
- Jika ada blocker/open decision yang tidak dapat diselesaikan berdasarkan bukti, hentikan dan laporkan; jangan mengklaim PASS.
