# 12 — MySQL/TiDB Compatibility

- Database aktif tetap SQLite `~/.nutrivillage/nv_demo.db`; tidak diganti.
- Environment MySQL/TiDB pengujian **tidak tersedia** pada stage ini; migration tidak dijalankan pada MySQL/TiDB. **Tidak ada klaim kompatibilitas MySQL/TiDB.**
- Risiko yang perlu diuji: rebuild `nutrition_facts.bdd_percent` nullable (SQLite memakai rebuild; MySQL perlu ALTER/MODIFY), tipe JSON/BOOLEAN/DateTime, foreign key `ON DELETE`, unique constraint, index, transaction/upsert, DECIMAL/Numeric rounding, default server, dan timestamp.
- Prosedur yang direkomendasikan: siapkan MySQL/TiDB test instance terpisah; backup; jalankan migration DDL versi MySQL; bandingkan schema via inspection; jalankan integration assertions (counts, FK orphan 0, NULL, multi-alergen, JSON); uji rollback/restore; baru pertimbangkan deploy. Tidak dilakukan pada stage ini.