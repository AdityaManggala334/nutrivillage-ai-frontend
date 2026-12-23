# 14 — Regresi SAW, GGL, dan Formula Biaya Resep

## File formula/dilindungi — hash vs baseline
| File | Status hash |
|---|---|
| `app/services/recommender.py` | **SAMA** (`a13298911fb9d056...`) |
| `app/services/nutrition_core.py` | **SAMA** |
| `app/services/recipe_quality.py` | **SAMA** |
| `app/services/data_quality.py` | **SAMA** |
| `tests/db_guard.py` | **SAMA** |
| `tests/conftest.py` | **SAMA** |
| `src/components/meal-plan-results.tsx` | **SAMA** (`74d9156678c2393278a0e54132bd53ea86ea7ab142dd47859ffcfa659e0a90c1`) |
| `app/models/price.py`, `app/models/enums.py` | berubah (penambahan kolom/enum 5B.3.23, bukan formula) |

## Bukti regresi
- Bobot SAW dari snapshot: `{'N': 0.4, 'A': 0.3, 'M': 0.15, 'L': 0.15}` — sama sebelum/sesudah.
- Snapshot biaya & gizi menu identik; 177 resep dan 146 bahan tidak berubah; `system_config` identik.
- 96 harga bahan approved identik; hanya baris non-approved baru dan domain `market_*` yang bertambah.
- `test_saw_protection.py` dan seluruh suite 644 uji lulus.
- DatasetV2 FINAL aggregate SHA256 tetap `6adc8730ac23b7922ab5583f5ad5e49ecaf385e1c3d3237fe39dc85425cefef7` (16 file) — tidak ada perubahan Dataset FINAL.
- Formula GGL/biaya resep tidak disentuh; `hitung_gizi_semua_menu` tetap dipanggil hanya saat approval harga (perilaku existing). Tidak ada input harga siap santap yang masuk ke fungsi tersebut.
