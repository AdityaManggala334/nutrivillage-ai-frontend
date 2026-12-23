# 15 — Regresi SAW, GGL, Biaya Resep, dan Rekomendasi

Bukti: `logs/regression_5b324.json` (semua checks `true`) dan `logs/baseline_5b324.json`.

| Pemeriksaan | Hasil |
|---|---|
| Hash snapshot biaya 177 resep (id, nama, servings, estimated_cost, eligibility) == baseline | **true** (`b08fb865…` sama) |
| `menu_biaya` 11 menu engine dari `bangun_snapshot` == baseline | **true** |
| `menu_harga_lengkap` 11 menu == baseline | **true** |
| Bobot SAW `{N:0.4, A:0.3, M:0.15, L:0.15}` == baseline | **true** |
| 96 baris harga approved identik dengan backup pra-remediasi (hash) | **true** |
| Biaya resep & menu biaya identik dengan backup pra-remediasi | **true** |
| Rekomendasi `KELUARGA_5` 100k Kab. Madiun baseline | `status=ok`, `total_biaya_harian=13647` (tidak berubah karena 96 harga approved & biaya resep identik) |
| `meal-plan-results.tsx` hash | `74d91566…` tidak berubah |

- Tidak ada perubahan kode pada `recommender.py`, `nutrition_core.py`, bobot SAW, batas GGL, rumus energi/protein, pembagian sesi makan, alokasi anggaran, atau formula biaya resep.
- Harga warung (`market_*`) tidak dibaca oleh `engine_data`/`recommender`/`recipe_quality`; hanya layanan transparansi baru yang membacanya untuk tampilan.
