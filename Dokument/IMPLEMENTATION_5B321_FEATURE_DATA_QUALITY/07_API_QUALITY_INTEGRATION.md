# 07 — Integrasi API Kualitas

Status: **VERIFIED**

## Perubahan backend
- Baru: `app/services/recipe_quality.py` — `bangun_kualitas_bahan(db, recipe_id, menu)` menyusun daftar kualitas per bahan dari tabel final/snapshot: `final_ingredient_attributes`, `nutrition_facts` + `nutrition_attribute_status`, `prices`, `allergen_final_evidence`, `local_production_records`, `seasonal_evidence`, `local_availability`.
- `app/schemas/master.py`: `RecipeOut.ingredient_quality: list[dict]` (aditif, default kosong).
- `app/routers/recipes.py`: endpoint detail mengisi `ingredient_quality`; endpoint daftar tidak berubah.
- Sifat: read-only, aditif, tidak menghitung ulang status, tidak mengisi NULL, tidak mengubah formula/skor/eligibility.

## Perubahan frontend
- `src/server/backend-api.ts`: tipe `ingredient_quality` pada `BackendRecipe`.
- `src/server/recipes.ts`: memetakan `ingredient_quality` → `ingredientQuality`.
- `src/schemas/domain.ts`: field `ingredientQuality`; `src/schemas/ingredient-quality.ts`: skema zod.
- Route baru `src/app/api/shopping-list/item/route.ts` + helper `backendAddManualShoppingItem`/`addManualShoppingItemDb` untuk temuan bug FR-06 (tambah bahan manual 404).

## Verifikasi
- `logs/api_quality_e2e.json`: recipe 60 → 3 bahan; recipe 154 → 7 bahan; atribut gizi 18/bahan.
- `logs/runtime_api_5b321.json`: live `/api/v1/recipes/60` 200, `ingredient_quality` 3 bahan; `/api/v1/schools` tanpa token 401; `/health` & `/ready` 200.
- Tes: `tests/test_p5b321_quality_api.py` (11 tes) + `tests/test_p5_data_quality_propagation.py` (12 tes) lulus dalam regresi penuh.
