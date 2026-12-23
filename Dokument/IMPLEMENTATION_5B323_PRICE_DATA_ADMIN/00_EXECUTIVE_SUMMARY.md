# 00 — Executive Summary Stage 5B.3.23

**Judul:** Practical Food Price Data Acquisition & Admin Management — Harga Bahan Pangan (`INGREDIENT_PRICE`) dan Makanan Siap Santap (`READY_TO_EAT_PRICE`)

**Status akhir:** **PASS_WITH_CAVEATS**
**Tanggal:** 2026-12-22

## Hasil utama
- **Data harga bahan pangan nyata:** 105 baris harga pasar SISKAPERBAPO Jatim tanggal **2026-12-21** (Kabupaten Madiun 42 baris, Kota Madiun 63 baris) tersimpan di `scraped_prices`; 36 baris terpetakan ke bahan master (kode BP), 69 baris belum dipetakan/komoditas non-pangan. Tabel `prices` tetap 147 baris (tidak ada penghapusan).
- **Data makanan siap santap nyata:** **7 warung makan** (hanya `WARUNG_MAKAN`) di wilayah Madiun, **138 menu**, **138 observasi harga** dari halaman publik MenuKuliner.net yang diperbarui **2026-12-15**; disimpan terpisah di tabel `market_vendors`, `market_menus`, `market_price_observations`, `market_price_status_history`.
- **Pemisahan domain:** harga siap santap berstatus `DISPLAY_ONLY`, tidak dibaca mesin rekomendasi/SAW/GGL, tidak mengubah biaya resep. Snapshot biaya menu, gizi menu, harga bahan, dan bobot SAW **identik** sebelum vs sesudah perubahan; 96 baris `prices` approved juga identik.
- **Normalisasi Decimal:** 390 baris diuji normalisasi (377 berhasil, 13 tidak dapat dikonversi). Contoh: `Rp44.000 / 400 gr/dos` → `Rp110.000,0000/kg`; `Rp22.000 / 1 liter` → `Rp22.000/liter` (tanpa asumsi densitas 1 g/ml); `Rp1.000 / Buah` → harga asli disimpan, normalized `NULL`. Harga siap santap hanya per unit penyajian (`porsi`, `gelas`, `paket`, `potong`, `buah`, `botol`), **tidak** dikonversi ke per 100 g.
- **Status tidak otomatis VERIFIED:** seluruh 138 observasi siap santap dan 102 scraped pending berstatus `UNVERIFIED`; admin dapat mengubah status lewat UI/API dengan histori append-only. 9 baris `prices` dari Dataset FINAL yang sebelumnya `VERIFIED` dipertahankan; tidak ada status baru yang otomatis `VERIFIED`.
- **Admin CRUD & nonaktifkan:** halaman `/admin/harga` (harga bahan + SISKAPERBAPO) diperluas dengan kolom normalisasi/verifikasi/expiry; halaman baru `/admin/harga-siap-santap` mengelola Warung, Menu Warung, dan Observasi Harga. Penghapusan kini soft-deactivate; riwayat tidak dihapus. RBAC: tanpa token 401, non-admin (user/petugas SPPG) 403, admin 200/201.
- **Keamanan DB:** backup penuh sebelum migrasi (`nv_demo.bak-20261222-171148-pre-5b323.db`, SHA256 `bea8460d034aa885be3186ad24f0c9acfb865a9320adbd98a449dc86c24006cf`, restore verified, integrity `ok`), migrasi additive diuji di salinan (dry-run, apply dua kali idempoten), lalu diterapkan di DB aktif. Integrity akhir `ok`, FK check 0 baris, kolom/tabel lama utuh.

## Pengujian
- Backend penuh: **644 passed, 5 warnings in 30.84s**; 8 tes baru Stage 5B.3.23 lulus; regresi SAW/GGL/harga lapangan/scraped/isolation lulus.
- Frontend: `npm run typecheck` **exit 0**; uji Playwright desktop (1440px) & mobile (390px): halaman siap santap memuat 15 baris/halaman, tab Warung 7 baris, tab Menu, kolom Ternormalisasi/Verifikasi tampil, modal Tambah terbuka, tanpa console error, mobile tanpa overflow horizontal (`scrollWidth=390`, `clientWidth=390`).
- Keamanan akses UI: API Next admin dengan sesi admin 200 (138 item), sesi SPPG 403.

## Caveat utama
1. Seluruh 138 harga siap santap berasal dari **agregator publik** (harga delivery; dapat berbeda dari harga dine-in) dan berstatus **UNVERIFIED** — perlu pemeriksaan admin sebelum dianggap layak tampil sebagai harga `REVIEWED/VERIFIED`.
2. 51 harga bahan Dataset FINAL masih placeholder `UNVERIFIED`, 102 baris `scraped_prices` belum dipetakan/diverifikasi, dan 13 baris bersatuan tak terukur (harga asli disimpan tanpa konversi).
3. Fitur scraper SISKAPERBAPO existing menerima HTTP 403 saat memanggil endpoint tanpa sesi/CSRF; data 105 baris sudah tersimpan, namun tombol "Ambil Sekarang" dapat gagal sampai penanganan CSRF diperbaiki (di luar perubahan stage ini).
4. Migrasi hanya diuji pada SQLite; MySQL/TiDB belum diuji.

Lihat detail pada laporan 01–17 dan artefak di `artifacts/` serta log di `logs/`.
