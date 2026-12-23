# 12 — Full Regression Report

Tanggal: 2026-12-21T06:10:17

## Backend
- Full pytest: **617 passed, 2 warnings in 87.30s** (exit 0); log `logs/pytest.log`.
- Test bertambah 9 dari Stage 5B.3.19 (608 → 617): 6 kasus production JWT secret invalid, valid, development, dan pesan tanpa nilai secret.
- Setelah perbaikan isolasi test (`tests/conftest.py` + pemindahan test): full pytest tidak menyentuh DB aktif; hash DB tetap `29a7aab007f55c0b7e0c61fa8f87695aba2ae7a7581b82f3af81f4b6edc8300c` setelah test.
- Cakupan: auth/session/rate limit, RBAC, IDOR, SPPG, planning/meal plan/shopping list, recommender/SAW/ANDIL/GGL/biaya/sesi, migrasi, data quality, API schema.

## Frontend
| Perintah | Hasil | Log |
|---|---|---|
| `npm run typecheck` | exit 0 (sebelum & sesudah file pengguna berubah) | `logs/frontend_typecheck.log`, `logs/frontend_typecheck_final.log` |
| `npm run lint` | exit 0; 0 error, 14 warning lama (no-img-element/unused) | `logs/frontend_lint.log`, `logs/frontend_lint_final.log` |
| `npm run build` | exit 0 (build setelah perubahan Stage 5B.3.20) | `logs/frontend_build.log` |
| Build ulang setelah perubahan pengguna `meal-plan-results.tsx` (06:02:09) | exit 0 (`BUILD_ATTEMPT_1:0`); typecheck/lint final exit 0 | `logs/frontend_build_final.log` |
- Setelah build, frontend live `/login` 200. Server live tetap PID 510573 (tidak dihentikan).
- Catatan: build pertama paralel dengan pytest sempat gagal sementara pada resolusi font internal Turbopack; retry sukses. Tidak ada perubahan kode font.
- Perubahan pengguna `src/components/meal-plan-results.tsx` (mtime 06:02:09) bukan bagian Stage 5B.3.20 dan tidak ditimpa.

## Runtime API (backend PID 891083, kode terbaru)
- `/health` 200; `/ready` 200; `/api/v1/recipes` 200 (120; 109/8/3); `/api/v1/ai/health` 200.
- RBAC live: login user/admin/SPPG 200; user profile/meal-plans/shopping-list/history 200; admin users 200; SPPG schools/profile/assignment-letter 200, users 403.
- Tanpa auth: profile 401, AI 401. CORS lokal allow, asing 400.
- 422 redaction live PASS (3 endpoint; sentinel tidak ada di response/log).
- Recommendation runtime pada DB salinan terisolasi: 200, `keluarga.status=ok`; profile/meal-plans/shopping-list/history/ready 200 (`logs/runtime_isolated.json`). Tidak menulis rekomendasi ke DB aktif.

## Database / integrity
- Active DB: 46 tabel, integrity ok, foreign_key_check 0; backup pre-stage & pre-restart tervalidasi/restore test; dataset FINAL 16/16 hash cocok dan UJI 7/7 hash inti cocok.
- Insiden drop tabel oleh test pertama sudah dipulihkan dari backup; full pytest berikutnya tidak mengubah DB aktif.

## Tidak dijalankan
- MySQL 8/TiDB runtime (tidak tersedia), LLM provider aktif, load/concurrency test, fault injection 500 DB-down, deploy.
