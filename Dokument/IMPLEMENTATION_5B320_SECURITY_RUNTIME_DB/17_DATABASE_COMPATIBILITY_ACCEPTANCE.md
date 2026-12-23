# 17 — Database Compatibility Acceptance

| Database | Status | Bukti / Alasan |
|---|---|---|
| SQLite (aktif/dev) | **VERIFIED_RUNTIME** | 617 pytest; live `/ready` 200; integrity ok; FK check 0; FK enforcement PRAGMA 1; backup/restore checksum identik |
| MySQL 8 | **NOT_TESTED** | binary/docker tidak ada; port 3306 tertutup; hanya static review di `07` |
| TiDB | **NOT_TESTED** | binary/tiup/docker tidak ada; port 4000 tertutup; hanya static review di `08` |
| Migrasi P5 | **VERIFIED_STATIC_ONLY (SQLite-only)** | skrip menolak non-SQLite dan memakai PRAGMA/sqlite_master/sqlite3; belum ada port MySQL/TiDB |

## Insiden database
- DB aktif sempat kehilangan seluruh tabel karena urutan import test (fixture drop_all pada engine yang salah). Backup pra-stage utuh; backend dihentikan; DB dipulihkan exact dari backup setelah verifikasi checksum dan integrity; test isolation diperbaiki (`tests/conftest.py`, relokasi test). Full pytest ulang 617 passed dan tidak mengubah DB aktif. Detail di `01_BASELINE_AND_BACKUP.md` dan `13_FORMULA_DATASET_DATABASE_INTEGRITY.md`.

## Backup/restore
- Pre-stage `29a7aab007f55c0b7e0c61fa8f87695aba2ae7a7581b82f3af81f4b6edc8300c`: restore identik, 46 tabel, integrity ok.
- Pre-restart `e9f47523dcb38acaac640aba01ddb042a4c915268ffb9206df8ac8a2bdf5cf03`: restore identik, 46 tabel, integrity ok.
- Snapshot final: hash `e066f7b699437423015ef3c7d033c899f44bea61671e072a9b39ce1c9dcc546c` (06:02:31), 46 tabel, integrity ok, FK 0; aktivitas runtime eksternal dapat mengubah hash setelahnya.

## Kesimpulan
SQLite **siap dan terverifikasi**; MySQL 8/TiDB **belum dapat diterima sebagai kompatibel teruji** sampai pengujian runtime dilakukan. Status: **PASS_WITH_CAVEATS** untuk database compatibility.

- Snapshot terbaru (06:10:32): hash `2b80722000aed6750364ff8913dd4eef580f0d6130936185dc235764a1ca80fb`, 1.540.096 byte, 46 tabel, integrity ok, FK check 0; counts recommendations 38, history_entries 35, refresh_tokens 70 (aktivitas runtime eksternal berlanjut; legacy/final tetap). Bukti `logs/final_state_latest.json`.
