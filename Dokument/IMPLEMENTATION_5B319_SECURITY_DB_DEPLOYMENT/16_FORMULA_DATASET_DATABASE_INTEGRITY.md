# 16 — Formula, Dataset, and Database Integrity

## Formula (tidak diubah)
- SAW Gizi Seimbang 40/30/15/15 (bobot baku `N=0.40, A=0.30, M=0.15, L=0.15`), Hemat Anggaran 30/40/15/15, Tinggi Protein 50/20/15/15, Rendah Lemak 45/25/15/15, Pangan Lokal Maksimal 30/20/35/15.
- Alokasi sesi 5 waktu makan: 0.20/0.10/0.35/0.10/0.25 (energi & anggaran); `MEAL_SHARES` 1–5 tetap.
- `BATAS_LEMAK_PCT = 0.30`.
- ANDIL/GGL/biaya/nutrisi/direct serving/deduplikasi/safety gate/eligibility tidak disentuh; tidak ada promosi QUARANTINED; 109 tetap QUARANTINED, 8 DISPLAY_ONLY, 3 DEVELOPMENT_CALCULATION.
- Bukti: mtime file formula tidak berubah selama stage (recommender 00:31, nutrition_core 19 Des, engine_data 00:29 — sebelum stage 03:xx); test 608 lulus termasuk `test_saw_protection`, `test_recommender`, `test_alokasi_sesi`, `test_http_alokasi_sesi`.

## Dataset
- FINAL: 16 file; 16/16 hash cocok dengan laporan AUDIT_5B312; aggregate referensi `6adc8730ac23b7922ab5583f5ad5e49ecaf385e1c3d3237fe39dc85425cefef7`.
- UJI: 13 file; 7/7 hash inti cocok; aggregate referensi `ad2336ebf6bae1f3392319677ba515b5dc1bb1381bf3ba71a8541751e34d5c22`.
- Tidak ada file dataset diubah; tidak ada nilai gizi/harga/alergen/yield/BDD/bukti lokal ditambah.

## Database
- Aktif: 1.540.096 byte, SHA256 `9b1f65d4e15de6bcc86e8c4ffbc55abb95807323035eab447e9d060b1c73ed7f` (identik sebelum/sesudah stage).
- Backup pre-stage: 1.540.096 byte, SHA256 `1483bd12798aec4e262eb797411c6a434f0def14fedff24c0137eb5e81d396b5`; restore test identik.
- `integrity_check=ok`; `foreign_key_check=0`; orphan manual 0; duplikat 0.
- Data legacy/final utuh: ingredients 73+73, recipes 57+120, recipe_ingredients 894, nutrition_facts 73+73, nutrition_attribute_status 1.314, prices 72+73, evidence/mapping 10/74/79/73/120, users 7, history 30, meal plans 94, shopping lists 5/items 73, recommendations 33, recommendation_items 515.
- Tidak ada reset/seed/migrasi/penghapusan data pengguna.

## Kesimpulan
Formula **VERIFIED tidak berubah**; dataset **VERIFIED via hash file**; database **VERIFIED utuh**; kompatibilitas MySQL/TiDB **NOT_TESTED**.
