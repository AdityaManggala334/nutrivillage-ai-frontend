# 08 — TiDB Runtime Test

## Status: **NOT_TESTED**
- Tidak ada binary/tiup/Docker/Podman; port 127.0.0.1:4000 tertutup; tidak ada kredensial/lingkungan TiDB test.
- Tidak ada instalasi atau koneksi ke TiDB dilakukan.

## Static review
- Konfigurasi aplikasi sudah menyediakan `DATABASE_SSL_CA`, `DATABASE_SSL_VERIFY`, `SKIP_CREATE_DATABASE` dan engine MySQL/PyMySQL; TiDB Cloud kompatibel secara protokol MySQL.
- Tetapi perilaku DDL online, foreign key enforcement, JSON, decimal precision, collation/case sensitivity, timezone, auto-increment, transaction dan migrasi P5 belum diuji pada TiDB.
- Status seluruh item: **NOT_TESTED**; tidak ada klaim kompatibilitas runtime TiDB.
- Rekomendasi: uji pada TiDB Cloud dev/test terisolasi setelah MySQL lokal/8 teruji; backup terpisah, jangan pakai DB aktif.
