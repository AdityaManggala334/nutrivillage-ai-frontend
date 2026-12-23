# 15 — Recommended Integration Plan (Stage 5B.3.13)

Tanggal: 2026-12-21T00:07:51

Dokumen ini hanya rancangan; **tidak ada implementasi/integrasi yang dijalankan**. Formula SAW (40/30/15/15; 30/40/15/15; 50/20/15/15; 45/25/15/15; 30/20/35/15), bobot sesi (0.20/0.10/0.35/0.10/0.25), ANDIL, GGL, biaya, dan aturan rekomendasi harus dipertahankan.

## 1. Strategi pemetaan dataset ke database
- Tetapkan baseline DB resmi dan backup rollback; bekukan penulisan saat import.
- Buat mapping eksplisit `BP0001–BP0073` ↔ `ingredients.code`/ID internal; `id_hidangan`/`id_resep` ↔ `recipes.code`; jangan mengubah ID final.
- Mapping file final ke logical importer/table: 02→ingredients; 03/03b→nutrition_facts (+tabel/JSON status); 04/04c→recipes/recipe_ingredients; 05→prices; 06/06b→tabel bukti lokal/musim; 07/07b→ingredient_allergens + JSON; 01→recipes/status menu.

## 2. Perubahan schema/ORM minimum
- `NutritionFact.bdd_percent` harus dapat NULL/unknown atau importer menyimpan status unknown terpisah; jangan default 100 untuk BP0012.
- Tambah field/tabel untuk status/eligibility per atribut dan wilayah operasional (`MADIUN_LOCAL`/`PROXY_JAWA_TIMUR`) atau simpan di JSON/child table yang terdefinisi.
- `SeasonalAvailability` butuh bulan 1-12; buat tabel bukti musiman atau mapping eksplisit tanpa mengarang bulan.
- `Recipe`/`RecipeIngredient` perlu status kualitas/eligibility/direct serving; `Price` perlu wilayah operasional/eligibility; `LocalProductionRecord` perlu adapter importer.

## 3. Importer baru
- Adapter nama file/header/ID; jangan memakai importer lama apa adanya.
- Importer multi-alergen membaca 07+07b, mempertahankan semua komponen/status/cross-contact/not_guaranteed_free.
- Importer gizi mempertahankan NULL, status VERIFIED/ESTIMATED/UNVERIFIED, eligibility per atribut; tidak coercion 0.
- Importer harga mempertahankan wilayah administratif + operasional + status/eligibility; tidak memakai proxy/UNVERIFIED sebagai harga final.
- Importer resep menolak 04b kandidat; mempertahankan status B/C/D/direct serving dan yield NULL.

## 4. Strategi NULL/status/karantina
- Semua NULL tetap NULL; nilai NOT_AVAILABLE tidak menjadi 0; quarantined/display-only tidak masuk kalkulasi/rekomendasi aktif.
- Teruskan status per atribut ke response/engine; filter di recommender sebelum skor.
- Jangan menghasilkan rekomendasi yang tampak akurat dari data QUARANTINED/DISPLAY_ONLY.

## 5. Backup, rollback, dan validasi pasca-import
- Backup penuh DB + hash sebelum/sesudah; uji restore di salinan terpisah sebelum produksi.
- Validasi pasca-import: count per tabel, FK orphan 0, ID mapping 100%, multi-alergen BP0030/BP0044 lengkap, NULL count sesuai, status kualitas/eligibility tersimpan, harga proxy tidak tercampur, direct serving dikenali.
- Uji regresi formula/recommender dan bandingkan output sebelum/sesudah (harus tidak berubah kecuali data yang diizinkan).

## Syarat sebelum eksekusi
Seluruh blocker P0/P1 di `14_INTEGRATION_BLOCKERS.csv` ditutup, baseline DB resmi ditetapkan, schema/ORM/importer/API/frontend disetujui manusia, backup tersedia, dan tidak ada perubahan formula bisnis.
