# 15 — Full Regression Report

- Backend full pytest (run earlier this stage): **606 passed, 2 warnings**; log `logs/pytest.log` (dari Stage 5B.3.17; tidak ada perubahan kode Stage 5B.3.18).
- Frontend typecheck earlier exit 0; production build Stage 5B.3.16 exit 0; tidak ada perubahan frontend Stage 5B.3.18.
- API CRUD/AI: `logs/api_crud_ai.json` — semua status sukses (AI fallback, meal create/list/update/delete, shopping create/add/patch/delete).
- Browser SPPG: `logs/e2e_sppg.json` — 6 halaman SPPG 200, user biasa redirect dashboard, 0 API/console error.
- Cleanup: `logs/cleanup_temp_data.json` — data uji id 8 hilang, data legacy/final utuh.
- Tidak dijalankan ulang di Stage 5B.3.18: production build (tidak ada perubahan UI), AI provider aktif/timeout, CRUD browser form meal/shopping, MySQL/TiDB. Dinyatakan eksplisit.