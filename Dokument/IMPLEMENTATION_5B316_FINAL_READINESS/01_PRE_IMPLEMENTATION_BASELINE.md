# 01 — Pre-Implementation Baseline

- Waktu: 2026-12-21T01:32:26. Git: bukan repositori Git (branch/commit N/A), tidak ada commit.
- DB aktif: SQLite `~/.nutrivillage/nv_demo.db`, ukuran 1.540.096 byte, SHA256 `0b5097c8a06d89f0f3a48f92d38e95703a6318e32953ad2e9e45febf3dbdc9cc`; backup `backups/nv_demo_pre_5b316.db` (SHA256 `33e0ed7599dad4fe01137431d2eb39f4496727134826348ada842e0aea220cb9`), restore test `/tmp/opencode/nv_demo_restore_5b316.db` identik.
- Baseline counts: ingredients 146 (73 legacy + 73 final), nutrition_facts 146, nutrition_attribute_status 1314, recipes 177 (57 legacy + 120 final), recipe_ingredients 894, prices 145, local_production 10, seasonal_evidence 74, allergen evidence 79, ingredient_map 73, recipe_map 120, users 7, history_entries 30, meal_plans 94, recommendations 30, shopping_list_items 73.
- Dataset final: 16 file, aggregate `6adc8730ac23b7922ab5583f5ad5e49ecaf385e1c3d3237fe39dc85425cefef7`; Dataset UJI: 13 file, aggregate `ad2336ebf6bae1f3392319677ba515b5dc1bb1381bf3ba71a8541751e34d5c22`.
- Backend live sebelum stage: PID uvicorn 480558; frontend Next dev lama dihentikan terkendali untuk production build lalu dilayani oleh production server port 3000.
- Test deps sudah tersedia di `.venv` (pytest, httpx).