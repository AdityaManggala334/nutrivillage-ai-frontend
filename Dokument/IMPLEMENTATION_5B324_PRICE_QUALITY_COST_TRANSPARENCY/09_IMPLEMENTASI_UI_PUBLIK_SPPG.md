# 09 — Implementasi UI Publik & SPPG

## Komponen baru
`web-next/src/components/harga-menu-panel.tsx` (React Server Component, tanpa state klien):
- **Harga Menu** card:
  - Bagian **Harga di Warung**: daftar observasi warung per menu yang cocok persis — harga + satuan penyajian, nama warung & menu, lokasi, tanggal sumber, sumber & jenis, status (UNVERIFIED/REVIEWED/VERIFIED/EXPIRED), catatan, tautan sumber. Disclaimer DISPLAY_ONLY dan bukan per 100 g. Bila tidak ada: "Belum tersedia harga warung untuk menu ini."
  - Bagian **Estimasi Biaya Memasak Sendiri**: total per porsi (atau "Belum dapat dihitung"), label lengkap/belum lengkap + jumlah bahan terhitung, daftar bahan belum dapat dihitung, tanggal acuan harga terbaru, jumlah porsi.
  - Kotak keterangan perbandingan: "Estimasi biaya bahan lebih rendah" / "lebih tinggi" / "Belum dapat dibandingkan" + selisih terhadap warung termurah + status verifikasi warung + kalimat "bukan klaim penghematan pasti" + "Estimasi adalah biaya bahan per porsi, bukan keseluruhan biaya operasional memasak."
  - Accordion `<details>` **Rincian Biaya Bahan** (dapat dibuka/tutup, accessible `<summary>`): tabel Bahan | Jumlah digunakan | Harga pembelian & satuan | Biaya per porsi | Status harga. Menampilkan alasan bahan belum dihitung, nota konversi/BDD, catatan retensi minyak, sumber tanggal harga, status harga; footer "Total estimasi biaya bahan per porsi" atau "Total parsial (belum lengkap)".
- Integrasi:
  - `recipe-detail.tsx` (halaman publik `/recipes/[id]`): panel ditempatkan sebelum Informasi Gizi.
  - `sppg/sppg-menu-detail.tsx` (detail menu SPPG `/sppg/explore/[level]/[recipeId]`): panel tampil bila `recipe` tersedia (read-only).
- Skema & mapping: `schemas/domain.ts` (`CostTransparencySchema`, `WarungPriceSchema`, field `costTransparency`, `warungPrices`), `server/recipes.ts`, `server/backend-api.ts` (tipe + `backendListPublicMarketPrices`, `backendPriceHistory`, `backendEditScrapedPrice`).
- Tidak menyentuh `meal-plan-results.tsx` (hash tetap `74d9156678c2393278a0e54132bd53ea86ea7ab142dd47859ffcfa659e0a90c1`).

## Bukti browser
- `/recipes/43` Tahu Bacem: teks memuat Harga Menu, Harga di Warung (Rp1.500/potong, UNVERIFIED), Estimasi Rp1.400/porsi, "Estimasi biaya bahan lebih rendah", 3/3 bahan, rincian tabel (Tahu, Gula aren, Kecap) — desktop & mobile 390 tanpa overflow.
- `/recipes/108` Tempe Mendoan: "Estimasi belum lengkap"/total parsial, 4/6 terhitung, Tempe & Ketumbar "Belum dapat dihitung" (UNVERIFIED), catatan minyak digunakan vs terserap.
