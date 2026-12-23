# 07 — Desain Transparansi Biaya Bahan

## Aturan perhitungan (mengikuti formula existing, tanpa mengubahnya)
- Sumber biaya: harga `prices.status='approved'` terbaru per bahan (`recorded_date desc, id desc`), sama seperti `engine_data._peta_harga`.
- Berat bersih resep (`g`) → berat kotor dibagi BDD (`bdd_percent/100`) → kg → dikali harga/kg. Total resep dibagi `servings` = biaya per porsi.
- Volume (`ml`/liter):
  - harga per **liter**: langsung `liter × harga` (BDD tetap diterapkan seperti formula existing);
  - harga per **kg**: wajib `density_g_per_ml` bahan; tanpa densitas → **tidak dapat dihitung** (tidak pernah asumsi 1 ml = 1 g).
- Harga per liter untuk satuan resep massa (`g`) juga ditolak tanpa densitas.
- **Status kelayakan transparansi:** hanya `approved` + `verification_status` REVIEWED/VERIFIED + belum melewati `expires_at`. UNVERIFIED, REJECTED, EXPIRED, atau tanpa harga → `cost_per_portion=NULL`, `cost_status='BELUM_DIHITUNG'`, `reason` diisi; **bukan 0**.
- **Total parsial:** `complete=false`, `status='BELUM_LENGKAP'`, `missing_ingredients` berisi nama bahan; UI menulis "total parsial" dan "(belum lengkap)" serta tidak membandingkan sebagai klaim penghematan.
- **Minyak:** baris bernama mengandung "minyak" mendapat catatan bahwa retensi minyak tidak diketahui; biaya dihitung dari jumlah minyak yang **digunakan** di resep, bukan klaim terserap.
- **Harga warung (DISPLAY_ONLY):** dibaca dari `market_price_observations` join `market_menus`/`market_vendors`, hanya `WARUNG_MAKAN` aktif, menu aktif, observasi tidak REJECTED; status efektif menghitung EXPIRED; tidak pernah masuk biaya/SAW/GGL. Pencocokan ke resep hanya **persis** (normalisasi huruf kecil/spasi) pada `standardized_menu_name` atau `vendor_menu_name`; tanpa fuzzy.
- **Perbandingan:** hanya bila estimasi lengkap dan ada harga warung per unit penyajian (`porsi/paket/gelas/botol/potong/buah/bungkus`); label "Estimasi biaya bahan lebih rendah", "lebih tinggi", atau "Belum dapat dibandingkan"; selalu mencantumkan bahwa estimasi = biaya bahan, bukan keseluruhan biaya operasional memasak; status UNVERIFIED warung tetap disebut.
- Contoh data aktual (bukan dimasukkan ke DB): resep 43 Tahu Bacem lengkap Rp1.400/porsi vs warung Rp1.500/potong → "Estimasi biaya bahan lebih rendah" (selisih Rp100, harga warung UNVERIFIED). Resep 108 Tempe Mendoan: 4/6 bahan terhitung Rp318 (parsial; Tempe & Ketumbar UNVERIFIED → belum dapat dihitung) → "Belum dapat dibandingkan".
