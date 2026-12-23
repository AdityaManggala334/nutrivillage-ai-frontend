# 07 — SQLite, MySQL 8, TiDB Compatibility

Status keseluruhan: **STATICALLY_REVIEWED / NOT_TESTED untuk runtime MySQL 8 & TiDB**. Tidak ada klaim kompatibilitas teruji; MySQL/TiDB tidak tersedia di lingkungan ini dan tidak diubah/dipasang.

## Yang direview
- SQLAlchemy 2.0 models memakai tipe standar: `Integer`, `String(n)`, `Text`, `Boolean`, `Numeric(p,s)`, `Date`, `DateTime`, `JSON`, `Enum` via `SAEnum`; `server_default`/`func.current_timestamp()`; `UniqueConstraint` dan `Index` terdefinisi.
- Engine: URL default MySQL PyMySQL (`mysql+pymysql`), opsi TLS CA; `connect_timeout=10`, `pool_pre_ping`, `pool_recycle=280`; konfigurasi TiDB Cloud didukung (`DATABASE_SSL_CA`, `SKIP_CREATE_DATABASE`).
- Boolean: `Boolean` → TINYINT(1) di MySQL, 0/1 SQLite; JSON: MySQL JSON vs SQLite text JSON (SQLAlchemy serializes) — perlu verifikasi perilaku operator JSON jika ada query JSON; saat ini JSON dibaca/ditulis ORM, tidak ada operator JSON raw.
- Numeric: presisi eksplisit (harga 12,2; berat 5,1; skor 5,2); risiko pembulatan beda SQLite (real) vs MySQL DECIMAL perlu uji data nyata.
- `Enum` MySQL menghasilkan ENUM; penambahan nilai meal type butuh ALTER TABLE (komentar kode + DEPLOY). Tanggal/waktu naive (`utcnow`) — perlu kesepakatan timezone server MySQL/TiDB.
- Case sensitivity/collation: `users.email` disimpan lowercase di aplikasi; unique constraint; collation default MySQL bisa case-insensitive.
- Upsert meal plan memakai delete+insert ORM (portabel), bukan `ON CONFLICT` SQLite-specific. Tidak ada `AUTOINCREMENT` manual; PK autoincrement standar.
- Raw SQL SQLite-specific hanya di migrasi/CLI: `PRAGMA`, rebuild tabel, `sqlite3` (mis. `migrate_p1`, `migrate_p4` punya cabang MySQL untuk sebagian; **`migrate_p5_final_dataset_schema.py` eksplisit hanya SQLite** dan berhenti untuk non-SQLite).
- `migrate_p2`/`p3`/`p4`/`p5` memakai `ALTER TABLE ... ADD COLUMN`; MySQL 8 mendukung, tetapi DDL/rebuild dan tipe ENUM/JSON belum dijalankan pada MySQL.
- TiDB kompatibilitas MySQL 8 sebagian besar mengikuti MySQL, tetapi DDL online, foreign key enforcement, dan JSON/TTL/transaction semantics belum diuji.

## Rekomendasi sebelum klaim kompatibilitas
1. Siapkan MySQL 8 terisolasi dan TiDB Cloud dev/test; jangan pakai DB aktif.
2. Backup; jalankan skema fresh via metadata atau migrasi yang sudah diadaptasi (port P5 ke MySQL/TiDB); jalankan 608 test + smoke API.
3. Uji integritas FK, Decimal, JSON, Enum, collation email, timezone, upsert, konkurensi, backup/restore.
4. Sampai itu selesai: status MySQL 8 = **NOT_TESTED**, TiDB = **NOT_TESTED**; SQLite = **VERIFIED** untuk suite 608 test + runtime.
