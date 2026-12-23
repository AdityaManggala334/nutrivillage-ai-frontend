# 01 — Baseline and Backup

Tanggal audit: 2026-12-21T06:10:17

## Baseline aktual sebelum perubahan (bukan asumsi laporan lama)
- Root, backend, frontend **bukan repositori Git** (`git rev-parse` gagal). Tidak ada branch/commit/diff; perubahan dilacak manual.
- Backend live awal: uvicorn **PID 519607**, `127.0.0.1:8000`, command `.venv/bin/python .venv/bin/uvicorn app.main:app --host 127.0.0.1 --port 8000`, cwd `nutrivillage-ai-backend-main`, PPID 999 (systemd --user / scope Konsole), bukan unit systemd khusus; kode pra-remediasi masih dimuat.
- Frontend live: next-server **PID 510573**, port 3000; `/login` 200.
- Database aktif: SQLite `~/.nutrivillage/nv_demo.db`; tidak ada pergantian DB.
- Health awal: backend `/health` 200; frontend 200.
- Baseline DB aktual: 1.540.096 byte, SHA256 `67c6123652cceaae80a0bf38c19090297abc6e08f605b0a595bd64eeb65e7950` (mtime 2026-12-21 05:43:19), berbeda dari hash laporan Stage 5B.3.19 karena aktivitas runtime aplikasi setelah stage tersebut.
- Baseline counts: users 7, profiles 5, family_members 9, ingredients 146 (73 LEGACY + 73 FINAL_5B311), nutrition_facts 146, nutrition_attribute_status 1.314, recipes 177 (57 LEGACY + 120 FINAL_5B311), recipe_ingredients 894, prices 145, local_production_records 10, seasonal_evidence 74, allergen_final_evidence 79, ingredient_id_map 73, recipe_id_map 120, recommendations 34, recommendation_items 521, history_entries 31, meal_plans 94, shopping_lists 5, shopping_list_items 73, refresh_tokens 65, llm_explanations 3, schools 2, beneficiary_groups 3, sppg_officers 1, system_config 4.
- Baseline `PRAGMA integrity_check=ok`; `foreign_key_check=0`.
- Environment file: backend `.env`, frontend `.env.local`, backup lama `.env` semua mode 600 (inventory nama saja; tidak ada nilai dicetak).

## Backup dan restore
- Backup pre-stage (SQLite online backup API, source read-only): `backups/nv_demo_pre_5b320.db`, 1.540.096 byte, SHA256 `29a7aab007f55c0b7e0c61fa8f87695aba2ae7a7581b82f3af81f4b6edc8300c`, mode 600.
- Restore test terisolasi: `/tmp/opencode/nv_demo_restore_5b320.db`, checksum identik `29a7aab007f55c0b7e0c61fa8f87695aba2ae7a7581b82f3af81f4b6edc8300c`, integrity ok, foreign_key_check 0, 46 tabel.
- Backup tambahan sebelum restart backend: `backups/nv_demo_pre_restart_5b320.db`, 1.540.096 byte, SHA256 `e9f47523dcb38acaac640aba01ddb042a4c915268ffb9206df8ac8a2bdf5cf03`, mode 600; restore test `/tmp/opencode/nv_demo_restore_restart_5b320.db` identik checksum `e9f47523dcb38acaac640aba01ddb042a4c915268ffb9206df8ac8a2bdf5cf03`, integrity ok, 46 tabel.

## Insiden database saat full pytest dan pemulihan
- Pada full pytest pertama, urutan import test (file test baru mengimpor `app.core.config` sebelum test auth menetapkan `DATABASE_URL` temp) membuat settings cache menunjuk DB aktif; fixture `Base.metadata.drop_all()` test menghapus seluruh tabel DB aktif pada 2026-12-21 05:51:04 (hash `1b5e3997...`, 0 tabel). Backup pra-stage tetap utuh.
- Tindakan: backend dihentikan gracefully; salinan DB terdampak disimpan di `/tmp/opencode/nv_demo_empty_5b320.db`; DB aktif dipulihkan dari backup `nv_demo_pre_5b320.db` (byte-copy setelah backend mati); diverifikasi hash `29a7aab007f55c0b7e0c61fa8f87695aba2ae7a7581b82f3af81f4b6edc8300c`, 46 tabel, integrity ok, FK check 0, system_config 4, data pengguna/legacy/final utuh. Bukti: `logs/db_incident_before_restore.json`, `logs/db_restore_after_incident.json`.
- Pencegahan: test baru dipindahkan ke `tests/test_auth_session.py`; ditambahkan `tests/conftest.py` yang memaksa `DATABASE_URL` ke SQLite temp sebelum modul test diimpor. Full pytest diulang: 617 passed dan hash DB aktif tetap `29a7aab007f55c0b7e0c61fa8f87695aba2ae7a7581b82f3af81f4b6edc8300c` setelah test.
- Tidak ada restore ke DB aktif selain pemulihan insiden ini; backup tidak ditimpa.

## Catatan runtime
- Selama stage ada aktivitas aplikasi eksternal/konkuren (log backend menunjukkan login/recommendation dari klien lain) dan perubahan file pengguna `web-next/src/components/meal-plan-results.tsx` (mtime 06:02:09) yang bukan bagian perubahan Stage 5B.3.20. Keduanya tidak dihapus/ditimpa.
- Snapshot final DB pada `logs/final_state.json` (06:02:31): hash `e066f7b699437423015ef3c7d033c899f44bea61671e072a9b39ce1c9dcc546c`, 46 tabel, integrity ok, FK check 0; counts recommendations 36, recommendation_items 533, history_entries 33, refresh_tokens 69; legacy/final counts tidak berubah. Aktivitas runtime dapat mengubah hash setelah snapshot.

- Snapshot terbaru (06:10:32): hash `2b80722000aed6750364ff8913dd4eef580f0d6130936185dc235764a1ca80fb`, 1.540.096 byte, 46 tabel, integrity ok, FK check 0; counts recommendations 38, history_entries 35, refresh_tokens 70 (aktivitas runtime eksternal berlanjut; legacy/final tetap). Bukti `logs/final_state_latest.json`.
