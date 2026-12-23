# 01 — Baseline and Backup

Tanggal audit: 2026-12-21T03:25:50

## Repository dan runtime
- Root, backend, dan frontend **bukan repositori Git** (`git rev-parse` gagal); tidak ada branch, status Git, commit, atau diff Git. Perubahan dilacak manual di `14_REMEDIATION_CHANGELOG.md`.
- Backend live: uvicorn PID 519607, `127.0.0.1:8000`, kode pra-remediasi masih dimuat di memori (tidak di-restart sesuai larangan mengubah server live).
- Frontend live: next-server PID 510573, port 3000. Build production Stage 5B.3.19 dijalankan dan sukses; server live tetap melayani `/login` 200 dan `/recipes/154` 200.
- Database aktif: SQLite `~/.nutrivillage/nv_demo.db`; tidak ada pergantian ke MySQL/TiDB.
- `/health` 200; `/api/v1/recipes` 200 dengan 120 resep final; `/api/v1/ai/health` 200.
- `openapi.json` (development): 76 path, 111 operasi.
- Environment: development, `SEED_DEMO_ACCOUNTS=0`, `SEED_CONTENT=0`, `RESET_DATA=0`, LLM tidak dikonfigurasi (fallback).

## Database baseline (sebelum perubahan)
- Ukuran 1.540.096 byte; SHA256 `9b1f65d4e15de6bcc86e8c4ffbc55abb95807323035eab447e9d060b1c73ed7f`.
- `PRAGMA integrity_check` = `ok`; `PRAGMA foreign_key_check` = 0 baris; orphan check manual = 0; duplikat kunci utama/email = 0.
- Jumlah baris: users 7, profiles 5, family_members 9, ingredients 146, nutrition_facts 146, nutrition_attribute_status 1.314, recipes 177, recipe_ingredients 894, prices 145, local_production_records 10, seasonal_evidence 74, allergen_final_evidence 79, ingredient_id_map 73, recipe_id_map 120, recommendations 33, recommendation_items 515, history_entries 30, meal_plans 94, shopping_lists 5, shopping_list_items 73, refresh_tokens 65, llm_explanations 3, dataset_import_batches 5, schools 2, beneficiary_groups 3, sppg_officers 1.
- Legacy vs final: ingredients LEGACY 73 + FINAL_5B311 73; recipes LEGACY 57 + FINAL_5B311 120; nutrition_facts LEGACY 73 + FINAL_5B311 73; prices LEGACY 72 + FINAL_5B311 73.
- Eligibility 120 menu final: 109 `QUARANTINED`, 8 `DISPLAY_ONLY`, 3 `DEVELOPMENT_CALCULATION`.
- Temuan awal: `PRAGMA foreign_keys` = 0 (tidak ditegakkan per koneksi di SQLite); tidak ada orphan, sehingga pengaktifan aman.
- Data uji sementara Stage 5B.3.17/5B.3.18 sudah tidak ada (users 7).

## Backup dan restore
- Backup konsisten sebelum perubahan: `backups/nv_demo_pre_5b319.db` (SQLite online backup API, read-only source), 1.540.096 byte, SHA256 `1483bd12798aec4e262eb797411c6a434f0def14fedff24c0137eb5e81d396b5`.
- Restore test terisolasi: `/tmp/opencode/nv_demo_restore_5b319.db`, 1.540.096 byte, SHA256 `1483bd12798aec4e262eb797411c6a434f0def14fedff24c0137eb5e81d396b5`.
- Integrity check source, backup, restore: `ok`; foreign_key_check: 0; tidak ada restore ke database aktif.
- Selama stage, database aktif tidak diubah; hash akhir tetap `9b1f65d4e15de6bcc86e8c4ffbc55abb95807323035eab447e9d060b1c73ed7f`.

## Dataset baseline
- Dataset FINAL: 16 file; seluruh 16 hash file cocok dengan laporan `AUDIT_5B312_RUNTIME_COMPATIBILITY/16_HASH_AND_INTEGRITY_REPORT.md`; aggregate referensi `6adc8730ac23b7922ab5583f5ad5e49ecaf385e1c3d3237fe39dc85425cefef7` tidak berubah.
- Dataset UJI: 13 file; 7 hash inti yang tercatat cocok; aggregate referensi `ad2336ebf6bae1f3392319677ba515b5dc1bb1381bf3ba71a8541751e34d5c22`.
- Bukti: `logs/integrity_final.json`, `logs/db_integrity.json`.
