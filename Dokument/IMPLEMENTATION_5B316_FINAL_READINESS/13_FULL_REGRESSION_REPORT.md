# 13 — Full Regression Report

- Backend full pytest: **606 passed, 2 warnings in 88.60s** (exit 0). Log `logs/pytest.log`. Tidak ada test dihapus/dilemahkan.
- Frontend `npm run typecheck`: exit 0. `npm run lint`: exit 0 (0 error; 14 warning `<img>` lama).
- Frontend production build: **exit 0/BERHASIL**; log `logs/frontend_build.log`.
- Frontend E2E browser smoke: **exit 0**; home/login/recipe desktop+mobile; log `logs/e2e_smoke.json`, screenshot `artifacts/`.
- API live smoke: `/health` 200, `/api/v1/recipes` 200, 120 resep final dengan status; frontend production home/recipe 200.
- Belum dijalankan: E2E login terautentikasi dan seluruh alur pasca-login, component/browser test frontend lain, MySQL/TiDB test, admin importer API. Dinyatakan eksplisit tidak diklaim lulus.
- Regression integrity: legacy 73/57/resep/histori tetap; dataset final & UJI tidak berubah; formula tidak berubah.