# 01 — Pre-Implementation Baseline

- Git: root/backend/frontend bukan repositori Git (branch/commit N/A); tidak ada commit dibuat.
- DB `.env` aktual: `sqlite:////home/amputra/.nutrivillage/nv_demo.db`; bukan MySQL/TiDB. Proses runtime ditemukan (uvicorn/next), DB read-only snapshot awal SHA256 `6cf218ce8e05487b0647fde056abf6d0d9e748fc1a74f0eaf7083cbe49da7063`, 712704 byte.
- Backup sebelum perubahan dibuat di `backups/nv_demo_pre_5b314.db`; restore test terverifikasi.
- Baseline DB: ingredients 73, nutrition_facts 73, recipes 57, recipe_ingredients 269, prices 72, local_availability 49, seasonal_availability 516, ingredient_allergens 0, users 7, history_entries 29, meal_plans 94, recommendations 29.
- Dataset final sebelum: 16 file, aggregate `6adc8730ac23b7922ab5583f5ad5e49ecaf385e1c3d3237fe39dc85425cefef7`; dataset UJI: 13 file, aggregate `ad2336ebf6bae1f3392319677ba515b5dc1bb1381bf3ba71a8541751e34d5c22`.
- Test baseline: `pytest`/`httpx` tidak terpasang di `.venv`; full test suite tidak dapat dijalankan. Ini dicatat sebagai caveat, bukan dianggap lulus.
- Source backend/frontend saat audit: aggregate backend `d9fb8176c2c9d47010d68f0004cb4abed5f291a40cac38567e4908ca02c23c54`, frontend `fd0a01bd6efe3a9cd6bfe8f5bc755390d68dcf637fc5d068b58bbbd9ed2979b1`.