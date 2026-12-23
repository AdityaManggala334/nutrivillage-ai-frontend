# 10 — SPPG and Admin E2E

- Login role SPPG (`sppg@nutrivillage.id` dev account): **200**; `GET /api/v1/profile` 200; akses ke `/api/v1/users` (admin-only) **403** → authorization role bekerja.
- Login admin (`admin@nutrivillage.id`): **200**; `GET /api/v1/users` **200**; akses user biasa ke `/api/v1/users` **403**; tanpa auth **401**.
- Halaman `/sppg`, `/sppg/explore`, `/sppg/meal-planner`, `/sppg/shopping-list` ada di build production; **tidak dijalankan E2E browser SPPG** pada stage ini (tidak diklaim lulus).
- Hak akses endpoint admin/sppg terverifikasi melalui API authorization test.
- Admin informasi kualitas dataset melalui endpoint admin `IngredientOut/NutritionFactOut/PriceOut` schema sudah diperluas (Stage 5B.3.16), tetapi endpoint admin belum diuji manual dengan token admin pada stage ini.