# 02 — Database Backup and Integrity

- Backup konsisten: `backups/nv_demo_pre_5b318.db`, 1.540.096 byte, SHA256 `21a907eb6374cbe67c9b6fa9fd4fd5d7d2f720651882c6a6b752d4445b6ec9b8`; restore test identik.
- Cleanup transaksi: hanya baris milik user id 8 (E2E Stage 5317) yang dihapus; user 1–7 dan seluruh data legacy/final dipertahankan.
- Setelah cleanup: users 7, profiles 5, family_members 9, history_entries 30, meal_plans 94, shopping_lists 5, shopping_list_items 73; tidak ada user E2E tersisa. Recommendations 33 (data runtime/lain, tidak dihapus).
- DB active SHA256 `9b1f65d4e15de6bcc86e8c4ffbc55abb95807323035eab447e9d060b1c73ed7f`, 1.540.096 byte. Dataset final/UJI tidak berubah.
- Rollback tersedia dengan restore backup; tidak ada reset/seed/migrasi/penghapusan data legacy.