# 02 — Database Backup and Integrity

- Backup konsisten SQLite: `backups/nv_demo_pre_5b316.db` — 1.540.096 byte, SHA256 `33e0ed7599dad4fe01137431d2eb39f4496727134826348ada842e0aea220cb9`.
- Restore test ke `/tmp/opencode/nv_demo_restore_5b316.db`: ukuran/hash identik `33e0ed7599dad4fe01137431d2eb39f4496727134826348ada842e0aea220cb9`.
- DB aktif tidak direset/di-seed/di-migration ulang. Setelah stage hash `0b5097c8a06d89f0f3a48f92d38e95703a6318e32953ad2e9e45febf3dbdc9cc`; 1.540.096 byte; tidak ada penghapusan record legacy/histori.
- Jumlah tetap: legacy ingredients 73, legacy recipes 57, users 7, history_entries 30, meal_plans 94, recommendations 30, shopping_list_items 73; final ingredients 73, final recipes 120.
- Perubahan DB selama stage tidak terjadi; backup dan integritas siap rollback jika diperlukan.