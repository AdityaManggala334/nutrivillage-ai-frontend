# 08 — Meal Plan E2E

- Halaman `/meal-planner` authenticated: **200**, tidak ada crash/error console; screenshot `artifacts/desktop_meal_planner.png`.
- API `GET /api/v1/meal-plans?week_id=pekan-ini`: 200, akun uji memiliki 0 meal plan awal.
- Alokasi energi/anggaran/sesi tidak diubah; aturan sesi 0.20/0.10/0.35/0.10/0.25 tetap.
- Pembuatan, edit, hapus, dan copy meal plan via UI/API **belum dijalankan** pada E2E ini; backend test suite 606 lulus mencakup planning/meal plan. Status: page smoke PASS, CRUD E2E NOT_TESTED.