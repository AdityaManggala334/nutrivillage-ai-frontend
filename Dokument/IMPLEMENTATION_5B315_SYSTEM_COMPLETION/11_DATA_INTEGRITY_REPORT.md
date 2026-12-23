# 11 — Data Integrity Report

- Dataset final tidak berubah: 16 file, aggregate SHA256 `6adc8730ac23b7922ab5583f5ad5e49ecaf385e1c3d3237fe39dc85425cefef7`; dataset UJI 13 file, aggregate `ad2336ebf6bae1f3392319677ba515b5dc1bb1381bf3ba71a8541751e34d5c22`.
- DB setelah Stage 5B.3.15: ingredients 146 (73 legacy + 73 final), nutrition_facts 146, nutrition_attribute_status 1314, recipes 177 (57 legacy + 120 final), recipe_ingredients 894, prices 145, local_production 10, seasonal evidence 74, allergen evidence 79, ingredient map 73, recipe map 120.
- Legacy/intact: 73 legacy ingredients, 57 legacy recipes, 7 users, 30 history_entries (bertambah 1 dari aktivitas runtime), 94 meal_plans, 30 recommendations (bertambah 1), 73 shopping_list_items. Tidak ada penghapusan data legacy.
- Backend live sudah memuat 120 resep final; status 109 QUARANTINED, 8 DISPLAY_ONLY, 3 DEVELOPMENT_CALCULATION.
- DB hash saat laporan `0b5097c8a06d89f0f3a48f92d38e95703a6318e32953ad2e9e45febf3dbdc9cc` (berubah dari awal stage karena aktivitas runtime; backup `backups/nv_demo_pre_5b315.db` tersedia).