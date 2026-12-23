# 05 — Database Integrity

## Pemeriksaan
- Database: SQLite `~/.nutrivillage/nv_demo.db`, 1.540.096 byte, SHA256 `9b1f65d4e15de6bcc86e8c4ffbc55abb95807323035eab447e9d060b1c73ed7f`; tidak berubah selama stage.
- `PRAGMA integrity_check`: `ok`; `PRAGMA foreign_key_check`: 0 baris; orphan check manual 15 relasi: 0; duplikat: 0; `users.email` unik (constraint DB; cek error query tidak relevan).
- Foreign key didefinisikan pada profiles, family_members, recommendations, history_entries, meal_plans, shopping_lists, shopping_list_items, recommendation_items, refresh_tokens, recipe_ingredients, nutrition_facts, prices, final_ingredient_attributes, allergen_final_evidence, local_production_records, seasonal_evidence (daftar `PRAGMA foreign_key_list`).
- Baseline `PRAGMA foreign_keys=0` → FK tidak ditegakkan SQLite. **Remediasi**: event listener `connect` mengeksekusi `PRAGMA foreign_keys=ON` untuk engine SQLite; diuji `PRAGMA foreign_keys=1` pada koneksi baru. Tidak ada perubahan skema/data. Proses live perlu restart agar engine baru aktif; data saat ini sudah 0 orphan.
- Tabel final/evidence utuh: ingredients 146 (73 legacy + 73 final), recipes 177 (57 legacy + 120 final), recipe_ingredients 894, nutrition_facts 146, nutrition_attribute_status 1.314, prices 145, local_production_records 10, seasonal_evidence 74, allergen_final_evidence 79, ingredient_id_map 73, recipe_id_map 120, dataset_import_batches 5.
- Data operasional: users 7, profiles 5, family_members 9, recommendations 33, recommendation_items 515, history_entries 30, meal_plans 94, shopping_lists 5, shopping_list_items 73, refresh_tokens 65, llm_explanations 3.
- Tidak ada akun E2E sementara tersisa. Tidak ada reset/seed/migrasi/penghapusan.

## Klasifikasi
- Tidak ada orphan untuk diperbaiki; tidak ada data dihapus.
- Bukan Git repo; tidak ada diff database.

Bukti: `logs/db_integrity.json`, `logs/integrity_final.json`.
