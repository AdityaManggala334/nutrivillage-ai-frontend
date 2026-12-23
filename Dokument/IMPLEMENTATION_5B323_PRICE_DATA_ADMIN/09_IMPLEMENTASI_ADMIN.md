# 09 — Implementasi Admin (Backend & Frontend)

## Backend
- Model baru `app/models/market.py`: `MarketVendor`, `MarketMenu`, `MarketPriceObservation`, `MarketPriceStatusHistory`; kolom baru di `Price` dan `ScrapedPrice`.
- Service `app/services/price_normalization.py`: normalisasi Decimal bahan & siap santap (tanpa asumsi densitas, tanpa konversi ganda, tanpa bagi nol).
- Router `app/routers/market.py`:
  - Harga bahan: endpoint existing diperluas (metadata baru, normalisasi otomatis, validasi approval hanya jika `normalized_unit` kg/liter, status verifikasi tidak otomatis VERIFIED, soft-delete).
  - Scraped harga: verifikasi existing mengisi metadata/normalisasi pada `scraped_prices` dan `prices`; paket seperti `400 gr/dos` dapat dinormalisasi ke kg.
  - Siap santap: CRUD `/admin/market-vendors`, `/admin/market-menus`, `/admin/market-observations` + histori status; vendor hanya `WARUNG_MAKAN`; kategori menu divalidasi ke 9 nilai; harga per penyajian; `expires_at = source_date + 90 hari`; `effective_status` menjadi `EXPIRED` bila lewat 90 hari tanpa menghapus baris; DELETE = tolak/nonaktifkan (status REJECTED) + histori.
- Importer idempoten `scripts/import_5b323_market_prices.py`; migrasi additive `scripts/migrate_5b323_price_admin.py`.
- `lapangan.py` dan `master.py` ikut mengisi metadata/normalisasi saat membuat harga baru agar validasi approval tidak memblokir alur existing.

## Frontend (Next.js)
- `/admin/harga` (existing, diperluas):
  - Tabel harga bahan menampilkan harga asli/satuan, harga ternormalisasi, sumber + URL, tanggal sumber, status verifikasi/effective, exp keriwayat, status engine, dan penanda NONAKTIF.
  - Form Tambah/Ubah memuat `source_name`, `source_url`, `source_date`, `location`, `verification_status`, `normalization_note`, `is_active`. Tanggal kosong dikirim `null`; angka opsional kosong `null`.
  - Konfirmasi hapus diubah menjadi **Nonaktifkan** untuk prices/market (riwayat tetap).
- `/admin/harga-siap-santap` (baru, di navigasi "Harga Siap Santap"):
  - Banner `DISPLAY_ONLY`, tiga tab: **Observasi Harga** (default), **Menu Warung**, **Warung Makan** memakai `AdminMasterManager` yang diperluas.
  - Tabel observasi menampilkan menu, warung, kategori, harga/penyajian, hasil normalisasi, sumber, tanggal, status/effective, aksi Ubah/Nonaktifkan; form Tambah dengan pemilih menu, satuan penyajian, status verifikasi.
- API proxy Next `src/app/api/admin/[resource]` dan `[id]` mengizinkan resource `market-vendors`, `market-menus`, `market-observations`; `prices/[id]` menerima field metadata baru; seluruh route memeriksa sesi admin (`requireAdmin` → 401/403).
- Uji UI desktop/mobile (Playwright) lulus tanpa error; lihat laporan 12.
