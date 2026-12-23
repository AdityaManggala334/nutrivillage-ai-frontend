# 17 — Final Acceptance Report

## Status akhir: **PASS_WITH_CAVEATS**

| Kriteria | Status | Bukti |
|---|---|---|
| Data harga bahan pangan nyata terkumpul | PASS | 105 baris SISKAPERBAPO 2026-12-21 (Kab. 42, Kota 63), 36 terpetakan ke bahan master |
| Data harga siap santap nyata terkumpul | PASS (caveat sumber sekunder) | 7 warung `WARUNG_MAKAN`, 138 menu, 138 observasi MenuKuliner.net 2026-12-15 |
| Sumber, tanggal, satuan, lokasi, status tersimpan lengkap | PASS | Kolom `source_name/source_url/source_type/source_date/collected_at/original_*/normalized_*/location/verification_status/expires_at`; source_date NULL bila tak ada |
| Dua jenis harga terpisah | PASS | `prices`/`scraped_prices` (bahan) vs `market_*` (siap santap); tidak ada FK/campur; `market_*` tidak dibaca mesin |
| Siap santap DISPLAY_ONLY, tidak masuk SAW/biaya resep | PASS | Snapshot identik, approved prices 96→96, 0 perubahan biaya/gizi/bobot; uji khusus lulus |
| Kategori penjual hanya WARUNG_MAKAN; menu 9 kategori | PASS | 7/7 vendor WARUNG_MAKAN; semua kategori ∈ 9; vendor KANTIN/KATERING ditolak 422 |
| Normalisasi Decimal benar, tanpa densitas 1 g/ml, tanpa konversi ganda, tanpa bagi nol, NULL≠0 | PASS | 377/390 berhasil; 13 disimpan asli + NULL; uji unit & API; per porsi tidak ke per 100 g |
| Status tidak otomatis VERIFIED; 90 hari expiry; data kedaluwarsa disimpan | PASS | Semua impor UNVERIFIED; effective EXPIRED >90 hari; baris tidak dihapus; histori append-only |
| Admin CRUD & nonaktifkan berfungsi (bahan & siap santap) | PASS | Endpoint + UI `/admin/harga` & `/admin/harga-siap-santap`; soft delete; UI desktop/mobile lulus |
| RBAC admin & keamanan | PASS | 401/403/200 diuji; tidak ada hard delete; backup+restore; guard DB utuh |
| Regresi SAW/GGL/formula biaya resep | PASS | Hash file formula & `meal-plan-results.tsx` sama; snapshot identik; 644 tes lulus |
| Dataset FINAL tidak diubah | PASS | Aggregate SHA256 sama `6adc8730ac23b7922ab5583f5ad5e49ecaf385e1c3d3237fe39dc85425cefef7` |
| Laporan & artefak lengkap | PASS | 18 laporan (00–17), 11 CSV artefak, log baseline/final/tests/screenshot |
| Data seluruhnya terverifikasi & siap tampil | CAVEAT | 138 siap santap + 102 scraped + 51 prices masih UNVERIFIED; harga siap santap dari agregator delivery; scraper CSRF 403; migrasi hanya SQLite |

## Kesimpulan
Implementasi praktis Stage 5B.3.23 selesai dan aman: data harga bahan & makanan siap santap nyata tersimpan terpisah dengan normalisasi dan metadata lengkap, admin dapat mengelola/menonaktifkan tanpa menghapus riwayat, dan perhitungan biaya resep/SAW/GGL tidak berubah. Status `PASS_WITH_CAVEATS` diberikan karena data siap santap masih berasal dari sumber publik sekunder yang belum diverifikasi admin, sebagian data bahan belum dipetakan/terkonversi, dan scraper existing memerlukan penanganan CSRF.

## Artefak kunci
- `artifacts/harga_bahan_pangan_5b323.csv`, `harga_makanan_siap_santap_5b323.csv`, `sumber_data_5b323.csv`, `data_perlu_pemeriksaan_admin_5b323.csv`, `data_ternormalisasi_5b323.csv`, `data_tidak_dapat_digunakan_5b323.csv`, `data_dictionary_5b323.csv`, `changelog_5b323.csv`, `endpoint_api_5b323.csv`, `prices_tabel_5b323.csv`.
- `logs/baseline_5b323.json`, `logs/final_state_5b323.json`, `logs/migration_apply_5b323.json`, `logs/import_apply_5b323.json`, `logs/integration_regression_5b323.json`, `logs/ui_desktop_mobile_5b323.json`, `logs/tests_backend_full_5b323.log`, `logs/screenshots/`.
