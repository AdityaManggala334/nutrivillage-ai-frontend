# 14 — Integritas Database & Dataset

Status: **VERIFIED**

## Database aktif (`~/.nutrivillage/nv_demo.db`)
- SHA256 `2b80722000aed6750364ff8913dd4eef580f0d6130936185dc235764a1ca80fb`, 1.540.096 byte — sama dengan baseline; tidak ada switch/reset/seed/drop.
- 46 tabel; `integrity_check=ok`; `foreign_key_check=0`.
- Counts identik baseline: users 7, family_profiles 5, family_members 9, ingredients 146 (73 LEGACY + 73 FINAL_5B311), nutrition_facts 146, nutrition_attribute_status 1.314, recipes 177 (57 LEGACY + 120 FINAL_5B311), recipe_ingredients 894, prices 145, local_production_records 10, seasonal_evidence 74, allergen_final_evidence 79, ingredient_id_map 73, recipe_id_map 120, recommendations 38, history_entries 35, meal_plans 94, shopping_lists 5, shopping_list_items 73, refresh_tokens 70, llm_explanations 3, system_config 4, schools 2, sppg_officers 1, beneficiary_groups 3.
- Bukti: `logs/db_integrity_5b321.json`; backup pra-stage `backups/nv_demo_pre_5b321.db` dan pra-restart `backups/nv_demo_pre_restart_5b321.db` (SHA256 `214f1f42…`, integrity ok, 46 tabel).

## Dataset (tidak diubah)
- FINAL: 16 file, aggregate SHA256 `6adc8730ac23b7922ab5583f5ad5e49ecaf385e1c3d3237fe39dc85425cefef7` = referensi (`logs/dataset_hash_final.json`).
- UJI: 13 file, aggregate SHA256 `ad2336ebf6bae1f3392319677ba515b5dc1bb1381bf3ba71a8541751e34d5c22` = referensi (`logs/dataset_hash_uji.json`).

## Isolasi data uji
- Semua CRUD browser dan tes backend berjalan pada DB terpisah (temp SQLite / `/tmp/opencode/nv_5b321_e2e.db`); tidak ada data pengguna aktif yang dihapus/diubah.
