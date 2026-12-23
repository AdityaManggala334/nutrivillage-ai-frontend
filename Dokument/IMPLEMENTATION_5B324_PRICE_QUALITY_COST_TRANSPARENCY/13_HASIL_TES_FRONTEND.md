# 13 — Hasil Tes Frontend

- `npm run typecheck` → exit 0 (`logs/frontend_typecheck.txt`).
- `npm run lint` → exit 0; 0 errors, 14 warnings existing (unused `Button`, `<img>` di landing) (`logs/frontend_lint.txt`).
- `npm run build` (next build --turbopack) → exit 0; seluruh route termasuk `/recipes/[id]`, `/admin/harga`, `/sppg/explore/[level]/[recipeId]` berhasil dibangun (`logs/frontend_build.txt`).
- Uji browser Playwright (dev server lokal, backend di-restart dengan kode terbaru):
  - Desktop 1440: `/recipes/43` (Harga Menu lengkap + Harga di Warung Rp1.500/potong UNVERIFIED + label "Estimasi biaya bahan lebih rendah" + rincian 3 bahan); `/recipes/108` (total parsial Rp318, 4/6 terhitung, Tempe/Ketumbar "Belum dapat dihitung", catatan minyak); `/admin/harga` (kolom normalisasi, "Belum terkonversi", tombol Perbaiki → dialog, tombol Riwayat → dialog).
  - Mobile 390×844: `/recipes/43` dan `/recipes/108` tanpa overflow horizontal (`scrollWidth == clientWidth == 390`); `/admin/harga` lebar 375 px tanpa overflow.
  - Pemeriksaan teks DOM dan lebar halaman dilakukan langsung di browser.
- Screenshot: `screenshots/desktop_recipe_43_harga_menu_rincian.png`, `desktop_recipe_108_parsial_rincian.png`, `mobile_recipe_43_harga_menu_rincian.png`, `mobile_recipe_108_parsial_rincian.png`, `desktop_admin_harga_perbaiki_normalisasi.png`, `desktop_admin_harga_dialog_perbaiki.png`, `desktop_admin_harga_dialog_riwayat.png`, `mobile_admin_harga.png`.
