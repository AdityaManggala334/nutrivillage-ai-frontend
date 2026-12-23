# 07 — MySQL 8 Runtime Test

## Status: **NOT_TESTED**
- Audit lingkungan: binary `mysql`, `mysqld`, `mariadb`, `docker`, `podman`, `tidb-server`, `tiup` tidak ditemukan di PATH.
- Tidak ada direktori socket `/var/run/mysqld`; port TCP 127.0.0.1:3306 tertutup (`ConnectionRefusedError`).
- Tidak dilakukan instalasi/unduhan/pengubahan sistem sesuai aturan stage.

## Yang tersedia: static review
- Model SQLAlchemy memakai tipe standar (`Integer`, `String(n)`, `Text`, `Boolean`, `Numeric(p,s)`, `Date`, `DateTime`, `JSON`, `Enum` via `SAEnum`), `UniqueConstraint`, `Index`, `server_default`/`func.current_timestamp()`.
- Engine mendukung `mysql+pymysql` dengan `connect_timeout=10`, `pool_pre_ping`, `pool_recycle=280`, TLS CA via `DATABASE_SSL_CA`.
- Tidak ada bukti runtime MySQL 8; tidak ada klaim kompatibilitas teruji. Semua item Stage 4 (FK, unique, decimal, JSON, boolean/NULL, datetime, auto-increment, upsert, transaction, session, test suite) **NOT_TESTED** untuk MySQL.
- Langkah yang diperlukan sebelum klaim: siapkan MySQL 8 terisolasi, backup, buat DB test, jalankan skema/migrasi, test suite 617 + smoke API, uji rollback/restore. Jangan memakai DB aktif.
