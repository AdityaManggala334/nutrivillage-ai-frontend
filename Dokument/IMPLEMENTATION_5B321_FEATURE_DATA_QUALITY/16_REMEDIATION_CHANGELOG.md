# 16 — Changelog Remediasi & Perubahan File

Tanggal: 2026-12-21

## Perubahan backend
- BARU `tests/db_guard.py` — guard P0 menolak create_all/drop_all pada URL non-test/DB aktif.
- UBAH `tests/conftest.py` — DB uji SQLite temp + pemasangan guard sebelum impor aplikasi.
- BARU `tests/test_p5b321_isolation.py` — tes bukti guard.
- BARU `app/services/recipe_quality.py` — penyusun kualitas per bahan (read-only).
- UBAH `app/schemas/master.py` — field aditif `RecipeOut.ingredient_quality`.
- UBAH `app/routers/recipes.py` — isi `ingredient_quality` pada endpoint detail.
- BARU `tests/test_p5b321_quality_api.py` — tes API kualitas (isolasi, NULL≠0, harga approved, status passthrough).
- UBAH `tests/test_p5_data_quality_propagation.py` — fixture uji menambahkan tabel final (`FinalIngredientAttributes`, `NutritionAttributeStatus`, `AllergenFinalEvidence`, `SeasonalEvidence`, `LocalProductionRecord`) agar sesuai skema terkini.

## Perubahan frontend
- BARU `web-next/src/components/data-quality-panel.tsx` — panel 5 domain kualitas.
- BARU `web-next/src/lib/quality-display.ts` — label/tone status kualitas.
- BARU `web-next/src/schemas/ingredient-quality.ts` — skema zod.
- UBAH `web-next/src/components/recipe-detail.tsx` — render `DataQualityPanel`.
- UBAH `web-next/src/schemas/domain.ts` — field `ingredientQuality`.
- UBAH `web-next/src/server/backend-api.ts` — tipe `ingredient_quality` + `backendAddManualShoppingItem`.
- UBAH `web-next/src/server/recipes.ts` — pemetaan `ingredientQuality`.
- UBAH `web-next/src/server/planning.ts` — `addManualShoppingItemDb` (validasi input).
- BARU `web-next/src/app/api/shopping-list/item/route.ts` — perbaikan 404 tambah bahan manual (FR-06).

## Tidak diubah
- `src/components/meal-plan-results.tsx` (perubahan pengguna; SHA256 `74d91566…` tetap).
- Database aktif, dataset, formula, konfigurasi secret/env, data legacy/final.

## Catatan bukti
- Tidak ada commit/push/deploy (tidak ada repo Git). Perubahan dilacak lewat daftar mtime + dokumen ini.
- Folder artefak/log tidak memuat kredensial; akun E2E sementara hanya di `/tmp/opencode/` mode 600 dan DB isolasi.
