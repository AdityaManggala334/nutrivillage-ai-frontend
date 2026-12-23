# 06 — SPPG Full E2E

- Login browser akun SPPG dev → redirect `/sppg`.
- Hasil halaman (semua **200**, tanpa error API/console):
  - `/sppg` (dashboard) — 200, 2.466 char
  - `/sppg/schools` — 200, 658 char
  - `/sppg/explore` — 200, 1.378 char
  - `/sppg/meal-planner` — 200, 2.866 char
  - `/sppg/shopping-list` — 200, 1.676 char
  - `/sppg/settings` — 200, 1.072 char
- User biasa membuka `/sppg` diarahkan ke `/dashboard` (proteksi halaman role berjalan).
- Authorization API: SPPG ke `/api/v1/users` 403; SPPG `/profile` 200; admin `/users` 200 (Stage 5B.3.17).
- CRUD sekolah/meal planner/shopping SPPG belum dijalankan (hanya dashboard/page load); tidak ada klaim lebih. Screenshot `artifacts/desktop_sppg_*.png`, `mobile_sppg_dashboard.png`.
- Log `logs/e2e_sppg.json`.