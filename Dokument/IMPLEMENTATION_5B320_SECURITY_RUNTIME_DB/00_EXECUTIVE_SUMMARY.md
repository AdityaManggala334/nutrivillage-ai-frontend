# Stage 5B.3.20 — Security Remediation, Runtime Activation & Database Compatibility Validation

Tanggal: 2026-12-21T06:10:17  
**Status akhir: PASS_WITH_CAVEATS**

## Ringkasan hasil
- **JWT secret hardening**: backend `validate_production()` menolak kosong/default/placeholder/<32 char/variasi rendah; frontend `next.config` menolak start production dengan secret default; `server/auth.ts` validasi lazy production. Uji: backend 6 kasus invalid ditolak + valid diterima; frontend `next start -p 3001` default gagal exit 1 dan valid 200. Bundle static 0 hit secret.
- **ImageKit**: private key hanya di `.env` backend dan backup lama (nilai sama, permission 600); frontend static/server/build 0 hit; `.env.example` bersih; status **ROTATION_RECOMMENDED / NEEDS_USER_APPROVAL**.
- **Runtime activation**: PID lama 519607 dihentikan; PID baru **891083** (mulai 06:01:48) menjalankan source terbaru; `/ready` 200 membuktikan kode baru; `/health`, `/recipes` 200; log bersih.
- **422 redaction runtime**: login/register/refresh dengan sentinel → 422 tanpa sentinel di response, tanpa `input` sensitif, 0 sentinel di log.
- **SQLite FK runtime**: `PRAGMA foreign_keys=1`; insert orphan ditolak `IntegrityError`; rollback berhasil; copy DB terisolasi; DB aktif utuh.
- **CORS/headers/`/ready`**: CORS methods/headers eksplisit (bukan wildcard), origin asing 400, `X-Powered-By` dimatikan, `/ready` 200.
- **Full regression**: backend **617 passed, 2 warnings in 87.30s**; frontend typecheck exit 0; lint 0 error/14 warning; production build exit 0 (log build final lihat laporan 12). Runtime RBAC user/admin/SPPG & recommendation (copy DB) PASS.
- **Insiden & pemulihan**: full pytest pertama (import order test) sempat mengosongkan tabel DB aktif pada 05:51; backup pra-stage `29a7aab007f55c0b7e0c61fa8f87695aba2ae7a7581b82f3af81f4b6edc8300c` utuh; backend dihentikan, DB dipulihkan exact dari backup, test isolation diperbaiki (`tests/conftest.py` + relokasi test), full pytest ulang 617 passed tanpa menyentuh DB aktif. Tidak ada data legacy/final/pengguna hilang.
- **Dataset & formula**: FINAL 16/16 hash cocok; UJI 7/7 hash inti cocok; aggregate referensi `6adc8730ac23b7922ab5583f5ad5e49ecaf385e1c3d3237fe39dc85425cefef7`/`ad2336ebf6bae1f3392319677ba515b5dc1bb1381bf3ba71a8541751e34d5c22`; formula SAW/ANDIL/GGL/biaya/nutrisi/alokasi sesi/BATAS_LEMAK_PCT/safety gate tidak berubah.
- **Database snapshot final (06:02:31)**: `e066f7b699437423015ef3c7d033c899f44bea61671e072a9b39ce1c9dcc546c` 1.540.096 byte, 46 tabel, integrity ok, FK check 0; backup pre-stage `29a7aab007f55c0b7e0c61fa8f87695aba2ae7a7581b82f3af81f4b6edc8300c`, pre-restart `e9f47523dcb38acaac640aba01ddb042a4c915268ffb9206df8ac8a2bdf5cf03`, restore test identik.

## Caveat / blocker eksternal (NEEDS_USER_APPROVAL)
1. **P1** JWT secret production belum tersedia; `.env` aktif masih dev placeholder. Guard menolak production, tetapi provisioning secret acak kuat backend+frontend belum dilakukan (tidak mengubah env aktif).
2. **P1** Rotasi private key ImageKit diperlukan bila workspace/backup pernah tersalin; key lama = key aktif di backup. Tidak dirotasi otomatis.
3. **P1** MySQL 8 & TiDB **NOT_TESTED** — tidak ada binary/Docker/port; hanya static review; migrasi P5 **SQLite-only**.
4. **P2** CSP belum ada; rate limit in-memory; belum ada request ID/structured/audit log/rotasi log; list API belum paginasi.
5. **P2** Ada aktivitas runtime klien lain selama stage (recommendations/history/refresh token berubah) dan perubahan file pengguna `meal-plan-results.tsx` (bukan perubahan stage ini).

## Bukti
19 laporan + `logs/` (`pytest.log`, `pytest_targeted.log`, `frontend_*.log`, `backend_startup_guard.log`, `frontend_startup_guard.log`, `frontend_policy_test.log`, `frontend_bundle_secret_scan.json`, `imagekit_audit.json`, `runtime_api.json`, `live_rbac.json`, `runtime_422_after_restart.json`, `sqlite_fk_runtime.json`, `runtime_isolated.json`, `db_integrity.json`, `dataset_integrity.json`, `final_state.json`, `db_incident_before_restore.json`, `db_restore_after_incident.json`) + `backups/nv_demo_pre_5b320.db` & `nv_demo_pre_restart_5b320.db`. Tidak ada secret asli di laporan/artefak.

**STOP — Stage 5B.3.20 selesai; tidak melanjutkan Stage 5B.3.21, tidak commit/push/deploy, tidak reset/seed, tidak menghapus data pengguna, tidak mengubah dataset/formula.**
