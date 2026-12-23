# 03 — Audit & Remediasi E2: 51 Harga Placeholder Dataset FINAL

Artefak: `artifacts/e2_placeholder_prices_51.csv`.

## Kondisi awal
- 51 baris `prices` berstatus `pending` / `UNVERIFIED`, seluruhnya `dataset_version=FINAL_5B311`, `source_type=manual`, `location='Jawa Timur (proxy)'`, `source_date=2026-12-13`.
- 50 baris bersumber `"estimasi uji; <nama bahan>"` (placeholder); 1 baris `Beras untuk kuah menir` bersumber PIHPS BI via panganindonesia.com 2026-12-09 (proxy beras umum, bukan harga beras menir).
- Tidak ada overlap `ingredient_id` antara 51 harga pending dengan 36 baris scraped yang terpetakan (0 bahan).

## Pencarian sumber aktual (terlacak)
- **SISKAPERBAPO Jatim** 2026-12-21: hanya sebagian komoditas yang cocok makna dengan bahan placeholder. Padanan yang benar-benar dapat dipertanggungjawabkan: **Ikan teri** ↔ **Ikan Asin Teri** (Kabupaten Madiun, Rp80.000/kg).
- **AKSATA Pemkab Madiun** (`https://aksata.madiunkab.go.id/`, data 23 Des 2026) dicek: mayoritas komoditas (termasuk tempe, tahu, kangkung, kacang panjang, ketimun, pisang) menampilkan harga `-`; hanya Beras SPHP (Rp12.500/kg) dan Minyakita (Rp15.700/liter) yang tampil. Tidak ada harga untuk 50 placeholder.
- Komoditas seperti "Cabai" generik vs "Cabe Merah Besar/Rawit Merah", atau "Tomat hijau" vs "Tomat Merah", **tidak dipadankan** karena bukan komoditas yang sama.

## Remediasi diterapkan
- Script: `scripts/remediate_5b324_price_quality.py` (aditif; uji salinan dua kali idempoten).
- Perubahan: `prices` id **84** (Ikan teri, `ingredient_id=85`):
  - Harga Rp90.000 → **Rp80.000/kg**; sumber `SISKAPERBAPO Jatim: Ikan Asin Teri, Kabupaten Madiun, 2026-12-21`; `source_name='SISKAPERBAPO Jatim'`; `source_url` SISKAPERBAPO; `location/wilayah_administratif='Kabupaten Madiun'`; `recorded_date=source_date=2026-12-21`; `expires_at=2027-03-21`; normalisasi kg.
  - Status tetap **pending / UNVERIFIED** (tidak otomatis VERIFIED, belum dipakai biaya).
  - Harga lama (Rp90.000, estimasi uji, 2026-12-13) tersimpan di `price_history` id 3 (`action='changed'`).
- 50 placeholder lain dipertahankan apa adanya (tidak dikarang). Dampak: harga approved (96) tidak berubah; total biaya & rekomendasi tidak berubah.
