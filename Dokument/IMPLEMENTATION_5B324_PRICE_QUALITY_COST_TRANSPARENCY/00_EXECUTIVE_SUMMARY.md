# 00 — Executive Summary Stage 5B.3.24

**Judul:** Price Data Quality Remediation & Ingredient Cost Transparency UI
**Status akhir:** **PASS_WITH_CAVEATS**
**Tanggal:** 2026-12-23

## Hasil utama
- **Transparansi biaya bahan per porsi (baru, aditif):** layanan `recipe_cost_transparency` menghitung rincian biaya per bahan dari kuantitas resep aktual, BDD, dan harga `approved` yang belum kedaluwarsa. Bahan tanpa harga/konversi valid ditandai **Belum dapat dihitung** (NULL, bukan 0); total parsial tidak pernah disebut total lengkap.
- **Konversi aman:** ml/liter tidak diubah ke gram tanpa `density_g_per_ml` bahan; minyak dihitung dari jumlah yang **digunakan** di resep dengan catatan retensi minyak tidak diketahui; BDD tetap diterapkan seperti formula existing.
- **Dua harga di UI publik & SPPG:** panel **Harga Menu** tampil di detail resep `/recipes/[id]` dan detail menu SPPG. Isinya **Harga di Warung** (`market_*`, DISPLAY_ONLY, label UNVERIFIED, per porsi/potong/paket, tanpa konversi 100 g) dan **Estimasi Biaya Memasak Sendiri** + accordion **Rincian Biaya Bahan** (bahan, jumlah, harga pembelian & satuan, biaya per porsi, status harga). Selisih hanya keterangan: "Estimasi biaya bahan lebih rendah/tinggi" atau "Belum dapat dibandingkan" + pengingat estimasi = biaya bahan, bukan biaya operasional memasak.
- **Domain tetap terpisah:** harga warung tidak pernah masuk biaya resep, SAW, GGL, atau rekomendasi. Endpoint publik baru `GET /api/v1/market-prices` read-only; tidak ada mutasi untuk publik/SPPG.
- **Admin `/admin/harga`:** kolom normalisasi + status "Belum terkonversi", tombol **Perbaiki** (edit harga/satuan/catatan untuk baris pasar non-approved, nomor ulang normalisasi, tetap UNVERIFIED), tombol **Riwayat** (dialog riwayat `price_history`), tombol Setujui dinonaktifkan bila belum terkonversi. Perubahan harga approved/penonaktifan memicu hitung ulang biaya menu (`hitung_gizi_semua_menu`). Soft-delete tetap non-destruktif.
- **Remediasi E1–E5 (jujur, tanpa memaksakan):**
  - E1 105 `scraped_prices` (42 Kab. Madiun, 63 Kota Madiun; 36 terpetakan, 69 belum) diaudit; tidak ada pemetaan paksa.
  - E2 51 placeholder: **1** diperbarui dari sumber terlacak (Ikan teri: Rp90.000 → Rp80.000/kg, SISKAPERBAPO "Ikan Asin Teri" Kab. Madiun 2026-12-21; harga lama di `price_history`; tetap pending/UNVERIFIED). 50 sisanya tetap placeholder UNVERIFIED karena sumber resmi yang dicek (SISKAPERBAPO, Aksata Pemkab Madiun) tidak menampilkan harga untuk komoditas tersebut — tidak dikarang.
  - E3 13 gagal normalisasi: 7 barang non-pangan (kayu/besi/triplek) dan 6 satuan tak terukur (ekor/buah/bungkus); tidak ada dasar konversi terbukti → harga asli dipertahankan, status gagal tetap.
  - E4 138 observasi RTE (7 warung): nama menu, harga, satuan, sumber, tanggal lengkap 138/138; `standardized_menu_name` 0/138; berat porsi NULL 138/138; semuanya tetap UNVERIFIED. Tidak ada yang dihapus.
  - E5 scraper SISKAPERBAPO: diperbaiki memakai sesi cookie + token CSRF dari form halaman; uji live read-only berhasil menerima tabel (HTTP 200, 41.753 karakter). Kegagalan tetap dilaporkan jelas di `ScraperRun`/UI.
- **Regresi nol:** snapshot biaya 177 resep, 11 menu engine, bobot SAW, 96 harga approved identik dengan baseline & backup pra-remediasi (`logs/regression_5b324.json` semua `true`). `meal-plan-results.tsx` tidak disentuh (hash `74d91566…`).

## Pengujian
- Backend: **652 passed, 5 warnings** (`logs/backend_pytest_5b324.txt`), termasuk 8 tes baru transparansi biaya, konversi, harga UNVERIFIED/EXPIRED, total parsial, RBAC, harga warung, dan CSRF.
- Frontend: `npm run typecheck` exit 0; `npm run lint` exit 0 (0 errors, 14 warning existing); `npm run build` exit 0.
- Browser (Playwright): desktop 1440 & mobile 390 pada `/recipes/43` (lengkap + harga warung + label lebih rendah), `/recipes/108` (parsial + bahan belum dihitung + catatan minyak), `/admin/harga` (normalisasi, dialog Perbaiki, dialog Riwayat); tanpa overflow horizontal (mobile `scrollWidth == clientWidth`).
- DB: backup berlapis + SHA256 + integrity `ok` + FK 0; script remediasi diuji dua kali di salinan (idempoten) sebelum diterapkan.

## Caveat utama
1. Mayoritas resep belum lengkap biayanya: dari 120 resep aktif `FINAL_5B311` hanya **11 lengkap** (109 belum; 51 harga placeholder masih UNVERIFIED dan 1 harga Air approved kedaluwarsa 2023). UI menampilkan total parsial + daftar bahan belum dapat dihitung, bukan total lengkap.
2. Formula biaya existing (`engine_data`) memakai harga approved tanpa memeriksa `expires_at`; layanan transparansi menandai harga EXPIRED tidak layak. Karena formula tidak boleh diubah, `recipes.estimated_cost` lama bisa berbeda dari estimasi transparan untuk resep yang memakai harga kedaluwarsa — diusulkan perubahan terpisah.
3. 50 dari 51 harga placeholder belum punya sumber harga aktual terlacak; 69/105 baris scraped belum dipetakan; 138 harga warung UNVERIFIED dan hanya 2 nama menu yang cocok persis dengan resep (`Nasi Putih`, `Tahu Bacem`) sehingga sebagian besar menu menampilkan "Belum dapat dibandingkan".
4. Perbaikan scraper diuji live satu kali (read-only) dan lewat unit test parser CSRF; belum ada run scraper penuh ke DB aktif pada stage ini.
5. Migrasi/DB hanya diuji pada SQLite; MySQL/TiDB belum diuji.

Lihat laporan 01–17, artefak CSV di `artifacts/`, log di `logs/`, dan screenshot di `screenshots/`.
