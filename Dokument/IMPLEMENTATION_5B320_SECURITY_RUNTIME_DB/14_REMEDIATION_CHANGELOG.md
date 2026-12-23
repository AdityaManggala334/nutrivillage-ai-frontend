# 14 — Remediation Changelog (Stage 5B.3.20)

## File yang diubah oleh stage ini
| File | Perubahan |
|---|---|
| `nutrivillage-ai-backend-main/app/core/config.py` | `DEV_JWT_SECRET`, `jwt_secret_problem()` (min 32 char, unik ≥12, ≥2 kelas, tolak placeholder/default), dipakai `validate_production()`; pesan tanpa nilai secret |
| `nutrivillage-ai-backend-main/app/main.py` | CORS methods/headers eksplisit; endpoint `/ready` dengan `SELECT 1` + 503 generik |
| `nutrivillage-ai-backend-main/tests/conftest.py` | Baru: memaksa `DATABASE_URL` SQLite temp sebelum import test (mencegah test menyentuh DB aktif) |
| `nutrivillage-ai-backend-main/tests/test_auth_session.py` | Tambah 9 test guard JWT production/development/pesan redaksi |
| `nutrivillage-ai-frontend-main/web-next/src/lib/jwt-secret-policy.ts` | Baru: kebijakan JWT secret sisi server |
| `nutrivillage-ai-frontend-main/web-next/src/server/auth.ts` | Validasi production lazy + pesan tanpa nilai secret |
| `nutrivillage-ai-frontend-main/web-next/next.config.ts` | Fail-fast `JWT_SECRET` pada fase production server; `poweredByHeader:false`; komentar CSP |
| `Dokument/IMPLEMENTATION_5B320_SECURITY_RUNTIME_DB/backups/*.db` | Backup pre-stage & pre-restart, mode 600 |

## Perubahan operasional/data
- Backup pre-stage dibuat dan diverifikasi; backup pre-restart dibuat dan diverifikasi.
- Backend PID lama 519607 dihentikan; backend baru PID 891083 berjalan dengan source baru (dibuktikan `/ready`).
- DB aktif dipulihkan dari backup setelah insiden drop_table oleh test (lihat laporan 01/13); tidak ada penghapusan data pengguna/legacy.
- Permission `.env`/backup sudah 600 (tidak diubah nilainya); tidak ada rotasi secret.
- File pengguna `nutrivillage-ai-frontend-main/web-next/src/components/meal-plan-results.tsx` berubah pada 06:02:09 oleh aktivitas lain; bukan perubahan stage ini dan tidak diubah oleh kami.

## Tidak diubah / tidak dijalankan
- Tidak ada perubahan formula, dataset, schema/tabel, value data, atau endpoint contract breaking.
- Tidak ada commit/push/deploy/reset/seed/migrasi/rotasi ImageKit/migrasi MySQL.
- CSP, request ID/structured logging/audit log, pagination, Redis rate limiter, dan perluasan migrasi P5 belum dibuat.

## Bukti
`logs/pytest.log` (617 passed), `logs/frontend_*.log`, `logs/runtime_*.json`, `logs/live_rbac.json`, `logs/sqlite_fk_runtime.json`, `logs/backend_startup_guard.log`, `logs/frontend_startup_guard.log`, `logs/final_state.json`.
