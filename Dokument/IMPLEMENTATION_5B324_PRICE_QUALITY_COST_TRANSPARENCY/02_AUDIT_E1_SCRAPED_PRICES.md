# 02 — Audit E1: 105 `scraped_prices` SISKAPERBAPO

Artefak: `artifacts/e1_scraped_prices_105.csv`, ringkasan `artifacts/audit_summary_5b324.json`.

- Total **105** baris, tanggal `2026-12-21`, sumber SISKAPERBAPO Jatim (Disperindag Jatim), endpoint `https://siskaperbapo.jatimprov.go.id/harga/tabel.nodesign`.
- Sebaran wilayah: **Kabupaten Madiun 42**, **Kota Madiun 63**.
- Pemetaan: **36 terpetakan** ke bahan master (`ingredient_id` terisi), **69 belum** (termasuk komoditas non-pangan seperti besi beton, kayu, semen, pupuk, paku).
- Status: approved 2 (Beras Medium → Beras giling; BUNCIS → Buncis), pending 102, rejected 1 (Semen Gresik).
- 13 baris gagal normalisasi (rincian di laporan 04). 2 baris approved sudah membuat `prices` id 146 dan 147.
- **Tindakan:** audit saja; **tidak** memaksakan pemetaan 69 baris yang belum terpetakan dan tidak mengubah status baris pending. Verifikasi tetap kewenangan admin di `/admin/harga`.
