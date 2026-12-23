# 01 — Current Architecture (Read-Only Audit)

Tanggal: 2026-12-21T00:16:42

## Repository dan hash aktual
- Backend: 127 file source non-dependency; aggregate SHA256 `d9fb8176c2c9d47010d68f0004cb4abed5f291a40cac38567e4908ca02c23c54` (identik dengan Stage 5B.3.12).
- Frontend: 357 file source non-dependency; aggregate SHA256 `fd0a01bd6efe3a9cd6bfe8f5bc755390d68dcf637fc5d068b58bbbd9ed2979b1` (identik dengan Stage 5B.3.12).
- Dataset final: 16 file; aggregate `6adc8730ac23b7922ab5583f5ad5e49ecaf385e1c3d3237fe39dc85425cefef7`. Dataset UJI: 13 file; aggregate `ad2336ebf6bae1f3392319677ba515b5dc1bb1381bf3ba71a8541751e34d5c22`.
- DB snapshot read-only: `/home/amputra/.nutrivillage/nv_demo.db`, ukuran 712704 byte, SHA256 `6cf218ce8e05487b0647fde056abf6d0d9e748fc1a74f0eaf7083cbe49da7063`, mtime `2026-12-20T23:32:32.743565`.

## Komponen backend yang diaudit
- ORM: `app/models/catalog.py` (Ingredient, NutritionFact, IngredientAllergen, SeasonalAvailability, LocalAvailability, LocalProductionRecord), `recipe.py` (Recipe, RecipeNutrition, RecipeIngredient), `price.py` (Price, PriceVerification, PriceHistory), `history.py`/`planning.py`/`family.py` untuk transaksi.
- Importer: `app/services/dataset_import.py` (`impor_teks`, `impor_berkas`, `_registry_bahan`, `_siapkan_bahan`, `_siapkan_harga`, `_siapkan_menu`, `_siapkan_musim`, `_siapkan_lokal`, `_siapkan_alergen`); CLI `scripts/import_nutrivillage_dataset.py`.
- Service: `engine_data.py`, `recommender.py`, `nutrition_core.py`, `nutrition_status.py`, `data_quality.py`, `production_history.py`.
- API: router `app/routers/*` (content, recipes, recommendations, market, planning, history, profile, admin import).
- Migration pattern tersedia: `scripts/migrate_p1_nullable_nutrition.py`, `p2_dataset_v2_schema.py`, `p3_review_schema.py`, `p4_data_quality_schema.py`.

## Database aktual (read-only)
| Tabel | Baris |
|---|---:|
| ingredients | 73 |
| nutrition_facts | 73 |
| recipes | 57 |
| recipe_ingredients | 269 |
| prices | 72 |
| local_availability | 49 |
| seasonal_availability | 516 |
| ingredient_allergens | 0 |
| recommendations / items | 29 / 491 |
| history_entries | 29 |
| meal_plans | 94 |
| shopping_lists / items | 5 / 73 |

## Dependensi ID legacy
- `ingredients.code` dipakai importer/registry dan berelasi ke `recipe_ingredients.ingredient_id`, `nutrition_facts.ingredient_id`, `prices.ingredient_id`, `local_availability.ingredient_id`, `seasonal_availability.ingredient_id`, `ingredient_allergens.ingredient_id`, `shopping_list_items.ingredient_id`.
- `recipes.id` direferensikan `recommendation_items.recipe_id`, `history_entries.recipe_id`, `meal_plans.recipe_id`, `recipe_ingredients.recipe_id`, `recipe_nutrition.recipe_id`.
- Karena itu baris legacy tidak boleh dihapus/ditimpa; strategi menggunakan baris final baru + mapping + preservasi histori.

## Perbedaan kondisi dengan Stage 5B.3.12
Tidak ada perubahan source code/dataset/DB yang terdeteksi pada awal audit ini: hash backend, frontend, dataset final, dataset UJI, dan DB sama dengan laporan Stage 5B.3.12.
