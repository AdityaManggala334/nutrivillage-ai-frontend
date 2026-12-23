# 01 — Baseline & Test Isolation Gate (P0)

Tanggal: 2026-12-21

## Baseline
- DB aktif: `~/.nutrivillage/nv_demo.db`, SHA256 baseline `2b80722000aed6750364ff8913dd4eef580f0d6130936185dc235764a1ca80fb`, 1.540.096 byte, 46 tabel, `integrity_check=ok`, `foreign_key_check=0`.
- Backup pra-stage & pra-restart: `backups/nv_demo_pre_5b321.db`, `backups/nv_demo_pre_restart_5b321.db`; ukuran 1.540.096 byte; SHA256 `214f1f42a9cb3827b7aed22dbf072fce5fb334d0660e46191c1e5aa47c438dde`; integrity ok; 46 tabel; 7 user. Restore test byte-copy identik.
- Proses live: backend 933242 (port 8000, kode baru), frontend 510573 (port 3000). Stack E2E terisolasi: backend 8001 + frontend 3001, DB `/tmp/opencode/nv_5b321_e2e.db` (salinan backup), JWT_SECRET acak sementara.
- Tidak ada repositori Git di root/backend/frontend; pelacakan perubahan manual.
- File pengguna dilindungi: `src/components/meal-plan-results.tsx` (SHA256 `74d91566…`, salinan di `backups/user_meal-plan-results.tsx.protected`, dicatat di `logs/user_file_protection.txt`); tidak diubah.

## Implementasi gate isolasi
- `tests/db_guard.py` (baru): mem-patch `MetaData.create_all`/`drop_all` agar menolak URL yang bukan SQLite di direktori temp dan menolak eksplisit path DB aktif (`~/.nutrivillage/nv_demo.db`).
- `tests/conftest.py`: menetapkan `DATABASE_URL` ke SQLite `mkdtemp` baru dan memasang guard sebelum impor aplikasi.
- `tests/test_p5b321_isolation.py` (baru): membuktikan operasi destruktif ditolak pada URL non-test/DB aktif dan diizinkan pada DB test; URL dicatat tanpa kredensial.

## Bukti
- `logs/pytest_isolation.log`: 27 passed (1 warning).
- `logs/pytest_quality_unit.log`: 11 passed.
- `logs/pytest_full_5b321.log`: 628 passed, 0 failed.
- Hash DB aktif sebelum/sesudah seluruh tes tetap `2b807220…` (`logs/db_integrity_5b321.json`).

Status: **VERIFIED**.
