# 13 — Hasil Tes Integrasi Perhitungan

Bukti: `logs/integration_regression_5b323.json`; dibandingkan antara backup pre-stage (dimigrasi tanpa impor, untuk perbandingan snapshot) dan DB aktif post-import.

## Hasil
| Pemeriksaan | Hasil |
|---|---|
| Snapshot `engine_data.bangun_snapshot` (jumlah menu, biaya menu, gizi menu, harga per kg bahan, bobot) | **identik** (`snapshot_identical=true`, SHA pre = SHA post) |
| Jumlah menu | 11 → 11 |
| Biaya menu (`menu_biaya_identical`) | **true** |
| Gizi menu (`menu_gizi_identical`) | **true** |
| Harga bahan per kg (`bahan_harga_identical`) | **true** |
| Tabel inti (ingredients, recipes, recipe_ingredients, recipe_nutrition, nutrition_facts, system_config, budget_policies, regions, schools, sppg_officers) | **semua identik** dengan backup |
| Harga `prices` approved | **96 → 96** dan baris/kolom lama identik |
| Kolom lama `prices` & `scraped_prices` | identik dengan backup (`old_columns_preserved=true`) |

## Interpretasi
- Penambahan 7 warung, 138 menu, 138 observasi harga siap santap, 102 scraped pending, dan kolom metadata tidak mengubah satu pun biaya resep, gizi menu, harga bahan approved, atau bobot SAW.
- `market_*` tidak dibaca `engine_data`, `recipe_quality`, `planning`, maupun `recommender`.
- Harga bahan baru yang pending/UNVERIFIED tidak memengaruhi mesin sampai admin menyetujui (dan hanya jika satuan ternormalisasi kg/liter).
- Uji unit integrasi juga membuktikan approval harga paket hasil normalisasi (400 gr/dos → kg) menghitung ulang menu seperti perilaku existing; tidak ada perubahan formula.
