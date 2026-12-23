# 08 — Price, Local, and Seasonal Compatibility Audit

Tanggal: 2026-12-21T00:07:51

## Harga final
- 73 baris; status: REVIEWED=13, UNVERIFIED=51, VERIFIED=9.
- Wilayah operasional: MADIUN_LOCAL=23, PROXY_JAWA_TIMUR=50 (MADIUN_LOCAL = Kabupaten + Kota Madiun; PROXY_JAWA_TIMUR = proxy).
- Eligibility: DEVELOPMENT_CALCULATION=13, DISPLAY_ONLY=51, PRODUCTION_CALCULATION=9. UNVERIFIED tidak boleh dipakai sebagai harga aktual/final biaya; proxy tidak boleh dianggap harga lokal.
- Importer lama membaca `harga_per_kg`,`satuan`,`tanggal_data`; final memakai `harga`,`satuan_harga`,`tanggal_harga`,`wilayah_operasional`,`eligibility_harga`. Model Price tidak memiliki filed wilayah operasional/eligibility.

## Data lokal
- 10 observasi produksi; 10/10 `MADIUN_LOCAL`; 1/10 terpetakan (LOC010 BP0069), 9 tanpa FK; provenance administratif asli tetap ada.
- Importer lama tidak membaca `06_ketersediaan_bahan_lokal`; `_siapkan_lokal` diturunkan dari baris harga. Model `LocalAvailability` tidak menyimpan observasi produksi; `LocalProductionRecord` ada tetapi tidak dipakai importer.
- Produksi, pasar, musim dipisah; jangan menganggap produksi = ketersediaan pasar.

## Data musiman
- `06b_ketersediaan_musiman.csv` 74 baris kualitatif; hanya BP0001 DISPLAY_ONLY (pola April/Februari media sekunder), 72 NOT_AVAILABLE, 1 catatan.
- Schema `SeasonalAvailability` membutuhkan `month` integer 1-12 dan unique(ingredient_id, month); importer lama membaca `bulan_musim`/`nama_bahan`. File final tidak memiliki bulan numerik; pemetaan langsung akan salah atau gagal.

## Rekomendasi
Gunakan adapter/tabel bukti lokal dan musiman terpisah; pertahankan wilayah/eligibility di schema baru; jangan mengisi bulan/yield/harga hilang dengan asumsi.
