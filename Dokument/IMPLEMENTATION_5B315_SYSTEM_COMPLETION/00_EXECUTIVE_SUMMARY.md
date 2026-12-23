# Stage 5B.3.15 — Runtime Activation, API & Frontend Completion, Full Regression Validation

Tanggal: 2026-12-21T01:15:14  
Status akhir: **PASS_WITH_CAVEATS**

## Yang berhasil diperbaiki
- Backend live port 8000 diidentifikasi (PID lama 232340, cwd backend, DB SQLite `~/.nutrivillage/nv_demo.db`), backup konsisten baru dibuat (`backups/nv_demo_pre_5b315.db`) dan restore test identik. Backend di-restart terkendali ke PID baru; `/health` 200, `/api/v1/recipes` 200 memuat 120 resep final (109 QUARANTINED, 8 DISPLAY_ONLY, 3 DEVELOPMENT_CALCULATION) dengan field eligibility/status/alasan.
- API schema `RecipeOut` diperluas additive (`eligibility_resep`, `eligibility_reason`, `status_kualitas_resep_final`, `direct_serving_category`, `basis_porsi_status`, `yield_status`); katalog publik memfilter resep final aktif (jika dataset final ada) sehingga legacy tidak tercampur; detail/status tetap tersedia.
- Frontend: tipe `BackendRecipe`, schema `Recipe`, mapping `toRecipe`, kartu resep, dan detail resep menampilkan label Karantina/Hanya katalog/Kelayakan pengembangan/Saji langsung serta alasan eligibility; tidak ada klaim aman alergen baru.
- Test deps `pytest` dan `httpx` dipasang di `.venv` (bukan dependensi produksi); full backend pytest: **606 passed, 2 warnings**. Frontend `npm run typecheck`: **exit 0**; `npm run lint`: **exit 0** (0 error, 14 warning).
- API/frontend smoke live: `/health` 200, `/api/v1/recipes` 200 (120 final), halaman `/recipes/154` 200 menampilkan “Karantina — tidak untuk rekomendasi”; `/explore` redirect 307 (auth flow).

## Caveat / belum selesai
- `npm run build` production dan frontend E2E browser/Playwright tidak dijalankan (dev server `.next` sedang aktif); tidak diklaim lulus.
- E2E alur login/meal plan/shopping list/SPPG tidak dijalankan khusus; pytest backend mencakup auth/history/meal plan/recommender (606 test lulus).
- Importer final belum diekspos ke admin/API; tetap CLI dengan auth? (belum diekspos, aman).
- DB berubah selama runtime/observasi: history_entries 29→30, recommendations 29→30 (tidak ada penghapusan data legacy; backup tersedia). Hash DB `0b5097c8a06d89f0f3a48f92d38e95703a6318e32953ad2e9e45febf3dbdc9cc`.
- MySQL/TiDB compatibility belum diuji (hanya SQLite).
- Dataset final tetap 16 file, aggregate `6adc8730ac23b7922ab5583f5ad5e49ecaf385e1c3d3237fe39dc85425cefef7`; dataset UJI aggregate `ad2336ebf6bae1f3392319677ba515b5dc1bb1381bf3ba71a8541751e34d5c22`; tidak ada perubahan dataset/formula.

## Kesimpulan
Sistem live sudah mengaktifkan kode baru, API/frontend menampilkan status final untuk resep, backend regression suite lulus. Status `PASS_WITH_CAVEATS` karena frontend production build/E2E, admin importer API, dan MySQL compatibility masih terbuka.