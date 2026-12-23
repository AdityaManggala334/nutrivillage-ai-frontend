# 03 — Dataset Harga Bahan Pangan (`INGREDIENT_PRICE`)

## Isi data
- Artefak utama: `artifacts/harga_bahan_pangan_5b323.csv` (**105 baris** `scraped_prices` final) dan `artifacts/prices_tabel_5b323.csv` (**147 baris** tabel `prices` final).
- Sumber utama: SISKAPERBAPO Jatim tanggal **2026-12-21**; wilayah Kabupaten Madiun 42 baris, Kota Madiun 63 baris.
- Pemetaan ke bahan master: **36 baris terpetakan** ke kode BP (mis. Beras Medium→BP0001, Telur Ayam Ras→BP0008, Daging Ayam Ras→BP0009, Gula Kristal Putih→BP0057, Susu Bubuk 400 gr/dos→BP0072); **69 baris belum dipetakan** (komoditas non-pangan seperti semen/besi/paku/pupuk/kayu, atau komoditas tanpa padanan master seperti Beras Premium, Ikan Bandeng, Indomie).
- Status `scraped_prices`: `UNVERIFIED` 102, `REVIEWED` 2 (2 baris yang sudah di-approve admin menjadi price id 146–147), `REJECTED` 1.
- Status verifikasi `prices` final: `REVIEWED` 87, `UNVERIFIED` 51, `VERIFIED` 9 (total 147). 96 baris berstatus engine `approved` (sama persis dengan sebelum stage); 51 baris Dataset FINAL placeholder tetap `pending`/`UNVERIFIED`.

## Pemetaan eligibility & penggunaan mesin
- Hanya `prices.status='approved'` yang dibaca mesin; 96 baris approved tidak berubah. Baris baru/placeholder tidak masuk perhitungan biaya.
- Eligibility existing dipertahankan: 9 `PRODUCTION_CALCULATION`, 13 `DEVELOPMENT_CALCULATION`, 51 `DISPLAY_ONLY` (Dataset FINAL) + 72 legacy.
- Kolom baru diisi backfill: `source_name`, `source_date` (hanya untuk baris non-LEGACY dari `recorded_date`; baris LEGACY `source_date=NULL`), `original_price/unit`, `normalized_price/unit`, `location`, `verification_status`, `expires_at` (source_date+90 hari), `is_active=1`. Kolom lama diverifikasi identik vs backup (`old_columns_preserved.prices=true`).
- 2 baris approved hasil fitur scraped (id 146–147) kini memiliki metadata lengkap: Beras Medium 13.175/kg (2026-12-21, exp 2027-03-21) dan Buncis 10.750/kg.

## Keterbatasan
- Harga SISKAPERBAPO adalah rata-rata pasar kabupaten/kota, bukan harga satu pedagang.
- 102 baris belum diverifikasi/dipetakan admin; 13 baris tidak dapat dikonversi (lihat laporan 05/07).
- Tidak ada perubahan pada DatasetV2 FINAL di disk; hanya DB yang mendapat kolom/tabel baru dan data siap santap.
