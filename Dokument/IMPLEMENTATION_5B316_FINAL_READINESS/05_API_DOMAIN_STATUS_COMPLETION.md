# 05 — API Domain Status Completion

- Backend live `/api/v1/recipes`: 120 resep final dengan `eligibility_resep`, `eligibility_reason`, `status_kualitas_resep_final`, `direct_serving_category`, `basis_porsi_status`, `yield_status` (109 QUARANTINED, 8 DISPLAY_ONLY, 3 DEVELOPMENT_CALCULATION).
- Perubahan schema additive:
  - `RecipeOut`: field final resep + alasan.
  - `IngredientOut`: dataset_version, is_active, status_gizi/alergen/harga/lokal, canonical_decision, eligibility_master.
  - `NutritionFactOut`: bdd_percent nullable, bdd_status, status_kualitas_komposisi, eligibility_komposisi, karantina_5b33, dataset_version.
  - `PriceOut`: source_url, wilayah_administratif, wilayah_operasional, basis_harga, eligibility_harga, data_status, price_basis, dataset_version.
  - `LocalOut`: source_observation_id, wilayah_operasional, status_kualitas, id_bahan_kandidat; `SeasonalOut`: dataset_version.
- Semua field lama dipertahankan; nilai nullable agar data legacy/UNKNOWN tidak error. Full backend pytest 606 passed.
- Keterbatasan: field baru baru dipetakan langsung dari ORM; status agregat bahan dari `final_ingredient_attributes` belum di-join ke endpoint admin IngredientOut (akan tampil nullable); endpoint admin/terautentikasi belum diuji manual; kontrak publik detail harga/alergen/lokal belum seluruhnya ditambahkan. Tidak ada perubahan yang merusak endpoint lama.