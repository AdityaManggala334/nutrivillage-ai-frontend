# 09 — P5 Migration Portability

## Hasil audit statis `scripts/migrate_p5_final_dataset_schema.py`
- Skrip **eksplisit SQLite-only**: `path_db()` menolak URL non-`sqlite:///`; memakai `sqlite3` langsung, `PRAGMA table_info`, `PRAGMA foreign_keys=OFF/ON`, rebuild `nutrition_facts` dengan `ALTER TABLE ... RENAME`, DDL SQLite dialect, `sqlite3.connect` dan query `sqlite_master`.
- Kolom additive untuk ingredients, recipes, recipe_ingredients, prices, local_production_records memakai `ALTER TABLE ... ADD COLUMN`; nilai `DEFAULT` string/boolean; rebuild `nutrition_facts` untuk membuat `bdd_percent` nullable.
- Tidak portabel langsung ke MySQL 8/TiDB: `PRAGMA`, `sqlite_master`, `sqlite3`, `RENAME TABLE` + create table, dan tipe/dialect SQLite; rollback tidak disediakan sebagai down migration (hanya backup).
- Tidak dijalankan `--apply` pada DB aktif; file migrasi tidak diubah karena belum ada MySQL/TiDB terisolasi untuk validasi.

## Rekomendasi (stage terpisah, NEEDS approval)
1. Tambahkan cabang `mysql+pymysql` terpisah yang memakai `sqlalchemy.inspect`, `ALTER TABLE ... MODIFY` untuk nullable, `CREATE TABLE`/`ALTER TABLE ADD COLUMN` kompatibel MySQL 8/TiDB.
2. Uji dry-run/apply pada salinan MySQL 8 dan TiDB; bandingkan schema via inspector, data counts, FK, unique, index, default, NULL, decimal/JSON.
3. Sediakan backup + rollback SQL/down script dan jalankan test suite 617 + smoke API.
4. Jangan menjalankan migrasi eksperimental pada DB aktif.

## Status: **VERIFIED_STATIC_ONLY; runtime MySQL/TiDB NOT_TESTED**
