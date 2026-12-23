# 08 — Implementasi Backend & API (aditif)

## File baru
- `app/services/recipe_cost_transparency.py`
  - `hitung_rincian_biaya(db, recipe)` / `hitung_rincian_biaya_banyak(db, recipes)` → rincian per bahan + total + status kelengkapan + tanggal acuan harga + disclaimer + catatan minyak.
  - `daftar_harga_warung_publik(db)` dan `harga_warung_untuk_resep(db, recipe)` → output harga warung read-only; aman bila tabel `market_*` belum ada (skema legacy).
  - `_price_candidate_map` tahan bahan tanpa baris harga (tidak KeyError).
- `app/routers/market_prices.py` → `GET /api/v1/market-prices` (publik, read-only, `PublicMarketPriceOut`).

## Perubahan aditif
- `app/schemas/master.py`: `RecipeOut` + `cost_transparency` (dict|None), `warung_prices` (list).
- `app/schemas/market.py`: `PriceHistoryOut`, `PublicMarketPriceOut`, `ScrapedPriceEditRequest`.
- `app/routers/recipes.py`: daftar resep mengisi `cost_transparency` (bulk); detail mengisi `cost_transparency` + `warung_prices` di samping `ingredient_quality` existing.
- `app/routers/market.py`:
  - `GET /api/v1/admin/prices/{id}/history` (admin) → daftar `price_history`.
  - `PATCH /api/v1/admin/prices/{id}`: setelah perubahan material pada harga approved (atau perubahan status approved) memanggil `hitung_gizi_semua_menu`.
  - `DELETE /api/v1/admin/prices/{id}`: soft-delete tetap, ditambah hitung ulang bila harga approved dinonaktifkan.
  - `PATCH /api/v1/admin/scraped-prices/{id}` (admin): perbaiki harga/satuan/normalisasi/catatan untuk baris non-approved; baris approved ditolak 409; hasil normalisasi dari `normalize_ingredient_price`; status direset pending + UNVERIFIED.
- `app/main.py`: daftarkan router `market_prices`.
- `app/services/siskaperbapo.py`: sesi cookie + CSRF + error handling (laporan 06).
- Tidak ada perubahan pada `recommender.py`, `nutrition_core.py`, bobot SAW, GGL, rumus gizi, atau alokasi anggaran.

## Kontrak utama `cost_transparency`
Field: `currency`, `per`, `servings`, `complete`, `status`, `status_label`, `computed_total_per_portion`, `computed_total_per_portion_rounded`, `valid_count`, `invalid_count`, `total_ingredients`, `missing_ingredients[]`, `price_reference_dates[]`, `price_reference_date_latest`, `existing_recipe_estimated_cost`, `matches_existing_estimate`, `oil_retention_note`, `disclaimer`, `ingredients[]`.
Tiap bahan: `ingredient_id`, `name`, `quantity`, `unit`, `quantity_per_portion`, `bdd_percent`, `price_id`, `price_usable`, `price_status`, `verification_status`, `price_value`, `price_unit`, `price_original_value`, `price_original_unit`, `price_source_name`, `price_source_url`, `price_source_date`, `price_location`, `price_eligibility`, `conversion`, `bdd_applied`, `billed_amount`, `billed_unit`, `cost_per_portion`, `cost_total_recipe`, `cost_status`, `reason`, `oil_retention_note`.

## RBAC
- Publik & Petugas SPPG: hanya GET resep/publik (read-only). Endpoint admin menolak tanpa token (401/403) dan non-admin (403); diuji di `tests/test_5b324_cost_transparency.py`.
