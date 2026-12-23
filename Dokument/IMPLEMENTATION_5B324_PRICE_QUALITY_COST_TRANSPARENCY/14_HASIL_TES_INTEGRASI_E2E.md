# 14 — Hasil Tes Integrasi & End-to-End

- API integrasi (backend nyala di 127.0.0.1:8000):
  - `GET /api/v1/recipes/31` (Nasi Putih): `cost_transparency.status=LENGKAP`, total Rp1.297/porsi, `warung_prices=2`.
  - `GET /api/v1/recipes/43` (Tahu Bacem): LENGKAP Rp1.400/porsi, `warung_prices=1` (Warung SORASEM, Rp1.500/potong, UNVERIFIED).
  - `GET /api/v1/recipes/108` (Tempe Mendoan): `BELUM_LENGKAP`, total parsial Rp318,29, 4 terhitung / 2 belum (Tempe UNVERIFIED, Ketumbar UNVERIFIED), `warung_prices=0`.
  - `GET /api/v1/recipes/117` (Tahu Bacem lain): BELUM_LENGKAP Rp318, `warung_prices=1` → UI menampilkan "Belum dapat dibandingkan".
  - `GET /api/v1/market-prices`: 200, daftar harga warung publik (read-only) dikembalikan.
- E2E browser publik → SPPG: panel yang sama (`HargaMenuPanel`) dipakai di `recipe-detail.tsx` dan `sppg-menu-detail.tsx`; halaman SPPG memakai data `getRecipeForRequest` yang sama sehingga `cost_transparency`/`warung_prices` tersedia. (Halaman SPPG memerlukan paket aktif di sessionStorage untuk menampilkan menu; verifikasi visual dilakukan pada halaman resep publik dengan komponen yang sama.)
- E2E admin:
  - Login `admin@nutrivillage.id` → `/admin/harga` 200; data 105 baris pasar tampil (Kab. Madiun 42, Kota Madiun 63); baris gagal normalisasi menampilkan "Belum terkonversi" dan tombol Setujui nonaktif; dialog Perbaiki dan Riwayat berfungsi.
  - Non-admin tidak dapat memanggil endpoint admin (diuji di backend: user & SPPG 403; tanpa token 401/403).
- Keamanan DB: seluruh tes otomatis memakai DB temp; apply remediasi diuji di salinan terlebih dahulu.
