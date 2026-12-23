# 13 — Formula, Dataset, and Database Integrity

## Formula (tidak diubah)
- SAW Gizi Seimbang 40/30/15/15, Hemat Anggaran 30/40/15/15, Tinggi Protein 50/20/15/15, Rendah Lemak 45/25/15/15, Pangan Lokal Maksimal 30/20/35/15.
- `system_config` DB 4 baris: weight_nutrition 0.40, weight_budget 0.30, weight_local 0.15, weight_seasonal 0.15.
- Alokasi sesi 0.20/0.10/0.35/0.10/0.25; `BATAS_LEMAK_PCT=0.30`; ANDIL/GGL/biaya/nutrisi/direct serving/deduplikasi/safety gate/eligibility tidak disentuh.
- 109 resep QUARANTINED, 8 DISPLAY_ONLY, 3 DEVELOPMENT_CALCULATION, 57 legacy NULL eligibility; tidak ada promosi.
- Test 617 lulus termasuk proteksi SAW/golden/alokasi sesi; file formula tidak pernah diedit.

## Dataset
- FINAL: 16 file; 16/16 hash cocok dengan baseline; aggregate referensi `6adc8730ac23b7922ab5583f5ad5e49ecaf385e1c3d3237fe39dc85425cefef7`.
- UJI: 13 file; 7/7 hash inti cocok; aggregate referensi `ad2336ebf6bae1f3392319677ba515b5dc1bb1381bf3ba71a8541751e34d5c22`.
- Tidak ada perubahan value/nutrisi/harga/alergen/lokal/musim.

## Database
- Backup pre-stage: `29a7aab007f55c0b7e0c61fa8f87695aba2ae7a7581b82f3af81f4b6edc8300c`; restore test identik, 46 tabel, integrity ok, FK check 0.
- Backup pre-restart: `e9f47523dcb38acaac640aba01ddb042a4c915268ffb9206df8ac8a2bdf5cf03`; restore test identik, 46 tabel, integrity ok, FK check 0.
- Insiden: DB aktif sempat 0 tabel akibat test import-order (hash `1b5e3997...`); dipulihkan byte-copy dari backup pre-stage setelah backend dihentikan, hash kembali `29a7aab007f55c0b7e0c61fa8f87695aba2ae7a7581b82f3af81f4b6edc8300c`; bukti di `logs/db_incident_before_restore.json` dan `logs/db_restore_after_incident.json`. Tidak ada data pengguna/legacy/final hilang.
- Snapshot final DB (06:02:31): `e066f7b699437423015ef3c7d033c899f44bea61671e072a9b39ce1c9dcc546c`, 1.540.096 byte, 46 tabel, integrity ok, FK check 0. Counts final: users 7, profiles 5, family_members 9, ingredients 146 (73+73), recipes 177 (57+120), recipe_ingredients 894, nutrition_facts 146 (73+73), nutrition_attribute_status 1.314, prices 145, local_production_records 10, seasonal_evidence 74, allergen_final_evidence 79, ingredient_id_map 73, recipe_id_map 120, recommendations 36, recommendation_items 533, history_entries 33, meal_plans 94, shopping_lists 5, shopping_list_items 73, refresh_tokens 69, llm_explanations 3, system_config 4.
- Perubahan angka rekomendasi/history/refresh token berasal dari aktivitas runtime (termasuk login uji RBAC dan klien lain yang aktif bersamaan); data legacy/final tidak berubah. Aktivitas runtime dapat mengubah hash setelah snapshot; backup tersedia.

## Status: **VERIFIED**
- Formula; dataset via hash file; database via integrity/FK/backup/restore; insiden terdokumentasi dan pulih.

- Snapshot terbaru (06:10:32): hash `2b80722000aed6750364ff8913dd4eef580f0d6130936185dc235764a1ca80fb`, 1.540.096 byte, 46 tabel, integrity ok, FK check 0; counts recommendations 38, history_entries 35, refresh_tokens 70 (aktivitas runtime eksternal berlanjut; legacy/final tetap). Bukti `logs/final_state_latest.json`.
