# 12 — Database Baseline Audit

Tanggal: 2026-12-21T00:07:51

## Snapshot DB read-only
- Path: `/home/amputra/.nutrivillage/nv_demo.db`
- Ukuran: 712704 byte; SHA256 `6cf218ce8e05487b0647fde056abf6d0d9e748fc1a74f0eaf7083cbe49da7063`; mtime `2026-12-20T23:32:32.743565`.
- Tabel: 39; key counts: ingredient_allergens=0, ingredients=73, local_availability=49, local_production_history=0, local_production_records=0, nutrition_facts=73, prices=72, recipe_ingredients=269, recipes=57, recommendation_items=491, recommendations=29, seasonal_availability=516.
- Tidak ada penulisan, reset, restore, seed, migration, atau impor DB yang dilakukan stage ini. Jika runtime aplikasi menulis DB, snapshot ini bersifat sementara; jangan menghentikan proses aplikasi.

## Perbedaan dengan dataset final
- DB: ingredients 73 tetapi code legacy B001; recipes 57 vs final 120; recipe_ingredients 269 vs 625; prices 72 vs 73; local_availability 49 vs 10 observasi; seasonal_availability 516 vs 74 baris bukti musiman; ingredient_allergens 0 vs 73/79 komponen final.
- Schema DB/ORM tidak memiliki field untuk status/eligibility final, wilayah operasional, direct serving, atau bukti musiman kualitatif; lihat `04_DATASET_TO_DATABASE_MAPPING.csv`.

## Kesimpulan
DB development legacy **bukan** salinan dataset final dan belum dapat menerima struktur final tanpa mapping ID, penyesuaian schema/ORM, dan backup/rollback. Perbedaan jumlah bukan bukti korupsi; ini baseline runtime yang harus ditetapkan pada Stage 5B.3.13.
