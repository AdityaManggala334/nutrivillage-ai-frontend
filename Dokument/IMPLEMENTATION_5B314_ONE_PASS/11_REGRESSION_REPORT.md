# 11 — Regression Report

- Data legacy preserved: ingredients 73, recipes 57, recipe_ingredients 269, prices 72, local_availability 49, seasonal_availability 516, users 7, history_entries 29, meal_plans 94, recommendations 29, shopping_list_items 73.
- Formula constants unchanged (asserted): BOBOT_GOAL, BOBOT_SAW_BAKU, BOBOT_ENERGI_SESI, BOBOT_ANGGARAN_SESI, BATAS_LEMAK_PCT; nutrition_core/recommender formula tidak diubah.
- Engine fallback legacy tetap ada jika tidak ada dataset final aktif; test data legacy path tidak dihapus.
- Keterbatasan: full pytest/httpx suite tidak dapat dijalankan karena dependensi test tidak tersedia; frontend/API regression penuh belum dijalankan. Status regression: **PASS_WITH_CAVEATS / belum lengkap**, bukan klaim seluruh test lulus.