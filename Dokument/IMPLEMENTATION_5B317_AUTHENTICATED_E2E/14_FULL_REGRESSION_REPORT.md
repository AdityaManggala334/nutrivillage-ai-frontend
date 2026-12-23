# 14 — Full Regression Report

- Backend full pytest: **606 passed, 2 warnings in 87.88s** (exit 0); log `logs/pytest.log`.
- Frontend `npm run typecheck`: **exit 0**; log `logs/frontend_typecheck.log`.
- Frontend production build: dari Stage 5B.3.16 **exit 0** (tidak ada perubahan frontend Stage 5B.3.17); E2E dijalankan pada production server port 3000.
- Browser E2E authenticated: login invalid/valid, session, dashboard, profile, explore, recipe quarantine, meal planner, history, shopping list, favorites, logout, mobile recipe — semua 200 tanpa crash; log `logs/e2e_browser.json`, screenshot `artifacts/desktop_*.png` + `artifacts/mobile_recipe_quarantine.png`.
- API integration/authorization: log `logs/api_integration.json`; unauthorized 401, role 403/200 sesuai.
- Tidak dijalankan/ caveat: AI explanation, CRUD meal plan/shopping list UI, alur SPPG lengkap, registered account UI, production build ulang (tidak ada perubahan frontend). Tidak diklaim lulus untuk yang tidak dijalankan.