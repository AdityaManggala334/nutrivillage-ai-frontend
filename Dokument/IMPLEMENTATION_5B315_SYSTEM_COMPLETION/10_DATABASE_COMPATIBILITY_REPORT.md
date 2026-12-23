# 10 — Database Compatibility Report

- Database aktif tetap SQLite `~/.nutrivillage/nv_demo.db`; tidak diganti ke MySQL/TiDB.
- Migration Stage 5B.3.14 telah diterapkan pada SQLite (25 kolom, 7 tabel baru, `bdd_percent` nullable).
- Pemeriksaan statis: migration memakai tipe SQLAlchemy portabel/JSAON; rebuild `nutrition_facts` khusus SQLite perlu padanan ALTER MySQL/TiDB pada implementasi produksi.
- Uji pada MySQL/TiDB **belum dijalankan** (tidak tersedia environment teruji); tidak mengklaim kompatibilitas TiDB.
- Rekomendasi: uji migration pada salinan MySQL/TiDB sebelum deploy, terutama rebuild nullable/foreign key/unique index.