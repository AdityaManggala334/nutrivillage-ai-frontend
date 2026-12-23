# 02 — Database Backup and Integrity

- Backup konsisten sebelum E2E: `backups/nv_demo_pre_5b317.db` (1.540.096 byte, SHA256 `33e0ed7599dad4fe01137431d2eb39f4496727134826348ada842e0aea220cb9`); restore test identik.
- DB setelah E2E: 1.540.096 byte, SHA256 `30b8fd0fe7ccf90a8d31d81e4ae3ae79fb9d5064d9a0768626b027ad3f7e0427`, mtime 2026-12-21 02:56:08 lokal.
- Perubahan karena data uji sementara: users 7→8 (1 akun E2E Stage 5317), profiles 5→6, family_members 9→10, recommendations 30→31, history_entries 30→31. Tidak ada penghapusan user/histori legacy; shopping list tetap 5/73 items; tidak ada reset/seed.
- Akun uji sementara dibuat dengan kredensial acak yang tidak dicatat di laporan; data tetap ada untuk audit. Backup pre-stage dapat digunakan rollback bila diperlukan (belum dilakukan).
- Dataset final dan UJI tidak diubah.