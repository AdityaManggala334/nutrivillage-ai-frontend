# 06 — Frontend Test Report

- `npm run typecheck` (`tsc --noEmit`): **exit 0**; log `logs/frontend_typecheck.log`.
- `npm run lint` (`eslint`): **exit 0**, 0 errors, 14 warnings pre-existing (`<img>` pada komponen landing). Log `logs/frontend_lint.log`.
- `npm run build` production: **tidak dijalankan** karena dev server Next sedang aktif menggunakan `.next`; belum diklaim lulus.
- E2E browser/Playwright: tidak dijalankan; smoke HTTP live `/recipes/154` 200 dan `/explore` 307 (auth).
- Tidak ada crash pada status QUARANTINED/DISPLAY_ONLY/DEVELOPMENT pada halaman detail resep.