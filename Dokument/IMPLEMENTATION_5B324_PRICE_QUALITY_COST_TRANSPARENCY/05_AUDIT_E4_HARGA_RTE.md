# 05 — Audit E4: 138 Observasi Harga RTE (7 Warung)

Artefak: `artifacts/e4_rte_observations_138.csv`.

- Sumber seluruh baris: `MenuKuliner.net (agregator daftar harga delivery publik)`, `source_type=PUBLIC_WEB_AGGREGATOR`, `source_date=2026-12-15`; 7 vendor `WARUNG_MAKAN`, 138 menu, 138 observasi.
- Kelengkapan field inti: **nama menu 138/138**, **harga > 0 138/138**, **satuan 138/138** (`porsi` 45, `gelas` 48, `potong` 24, `buah` 12, `paket` 8, `botol` 1), **sumber 138/138**, **tanggal 138/138**, `expires_at` 138/138.
- Belum lengkap/tidak ada: `standardized_menu_name` **0/138** (belum terhubung ke nama resep), `portion_weight_g` **NULL 0/138** terisi → harga tidak dikonversi ke per 100 g.
- Status verifikasi: **138/138 UNVERIFIED**; riwayat status 138 baris.
- **Tindakan:** tidak ada baris dihapus/diubah status; seluruhnya tetap UNVERIFIED. Perbandingan dengan resep hanya memakai pencocokan **persis** nama menu (standar atau nama warung) dengan nama resep; saat ini hanya `Nasi Putih` dan `Tahu Bacem` yang cocok. Admin dapat mengisi `standardized_menu_name` di `/admin/harga-siap-santap` untuk menautkan menu lain tanpa mengubah status verifikasi.
