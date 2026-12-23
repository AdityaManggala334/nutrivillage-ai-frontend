# Database Drift Forensic Report — ANO-033 (Stage 5B.3.10)

Tanggal audit: 2026-12-20T23:31:43  
Mode: **READ-ONLY / FORENSIC ONLY — tidak ada reset, restore, seed, migration, import, atau penulisan database.**  
Status klasifikasi: **DRIFT_SEBAGIAN_BESAR_TERJELASKAN_DENGAN_BUKTI_RUNTIME_ACTIVITY; sisa UNRESOLVED_DATABASE_DRIFT untuk atribusi pelaku/request individual dan persetujuan baseline resmi.**

## 1. Fakta baseline

| Item | Nilai |
|---|---|
| Lokasi DB dari `.env` | `sqlite:////home/amputra/.nutrivillage/nv_demo.db` |
| Path aktual yang diperiksa | `/home/amputra/.nutrivillage/nv_demo.db` |
| Hash historis (laporan Stage 5B.3.5.1–5B.3.8) | `de3147587c61250a1160780e903286f3a93d2d0a36c3a024e56b93e24b87447f` (675840 byte) |
| Hash baseline Stage 5B.3.9 | `7aac9943638ef3d14f4b5913cc5b14930203e7928b0e02a4e5b892dc0aede622` (700416 byte) |
| Hash observasi pertama Stage 5B.3.10 | `9303560dfdfd3c079b435db3e2c2f184e26e73df98f3de30a80e9c96c67c81cf` (700416 byte), mtime `2026-12-20T23:15:27.749361` |
| Hash saat penulisan laporan | `9036e83e792c2f836853888f0c2767402ba984afe661974790a24e095fd30410` (700416 byte), mtime `2026-12-20T23:31:16.450897` |
| Hash pada verifikasi akhir (setelah laporan ditulis) | `6cf218ce8e05487b0647fde056abf6d0d9e748fc1a74f0eaf7083cbe49da7063` (712704 byte), mtime `2026-12-20T23:32:32.743565` |
| Backup lama yang cocok hash historis | `/home/amputra/.nutrivillage/nv_demo.bak-20261219-151151-pre-5b2a24.db` ada=True; SHA256 `de3147587c61250a1160780e903286f3a93d2d0a36c3a024e56b93e24b87447f`; ukuran 675840 byte; mtime `2026-12-18T15:37:58.327683` |

> Baseline berubah beberapa kali di luar penulisan audit ini: laporan S33–S38 mencatat `de314...` (675.840 byte), Stage 5B.3.9 mencatat `7aac...` (700.416 byte), observasi pertama Stage 5B.3.10 `930356...` (700.416 byte; mtime 2026-12-20 23:15:27 lokal), pemeriksaan saat penulisan laporan `9036...` (700.416 byte; mtime 2026-12-20 23:31:16 lokal), dan verifikasi akhir `6cf218...` (712.704 byte; mtime 2026-12-20 23:32:32 lokal). Aplikasi backend masih berjalan dan terus menulis; perubahan berasal dari aktivitas runtime eksternal, bukan penulisan stage ini. Selama Stage 5B.3.9 DB tidak berubah; perubahan setelah itu terjadi di luar audit.

## 2. Konfigurasi koneksi dan proses (tanpa mencetak secret)

- `.env` backend: `DATABASE_URL=sqlite:////home/amputra/.nutrivillage/nv_demo.db`; `SEED_CONTENT=0`; `RESET_DATA=0`; `SEED_DEMO_ACCOUNTS=0`. Secret/API key tidak dicetak.
- `app/db/session.py` membuat engine dari `settings.database_url`; `.env` menunjuk SQLite `~/.nutrivillage/nv_demo.db` — path yang sama dengan yang diperiksa. Tidak ada database MySQL/TiDB aktif yang dipakai untuk dev ini.
- `.env.example`/README memakai contoh MySQL, tetapi `.env` aktual menunjuk SQLite; contoh di dokumentasi bukan koneksi aktif.
- Proses yang diamati (read-only `ps`):
  - `232338    1181 Sun Dec 20 23:12:06 2026 /usr/bin/bash -c cd "/home/amputra/Downloads/Project Nutrivillage AI/NEW/nutrivillage-ai-backend-main" && setsid nohup .venv/bin/uvicorn app.main:app --host 127.0.0.1 --port 8000 > /home/amputra/.nutr`
  - `232340    1181 Sun Dec 20 23:12:06 2026 /home/amputra/Downloads/Project Nutrivillage AI/NEW/nutrivillage-ai-backend-main/.venv/bin/python .venv/bin/uvicorn app.main:app --host 127.0.0.1 --port 8000`
  - `232449    1181 Sun Dec 20 23:12:06 2026 node /home/amputra/Downloads/Project Nutrivillage AI/NEW/nutrivillage-ai-frontend-main/web-next/node_modules/.bin/next dev --turbopack`
  - `232492    1179 Sun Dec 20 23:12:08 2026 next-server (v15.5.25)`
- Log backend: `/home/amputra/.nutrivillage/backend-8000.log`, ukuran 8206 byte, mtime `2026-12-20T23:31:36.635082`; berisi startup uvicorn dan request runtime termasuk login serta `POST /api/v1/recommendations/keluarga?mode=komponen`.
- `app/main.py` lifespan hanya menjalankan `settings.validate_production()` dan `Base.metadata.create_all(bind=engine)` (idempoten), bukan seed/reset. Dengan `SEED_CONTENT=0`, `RESET_DATA=0`, `SEED_DEMO_ACCOUNTS=0`, bukti startup tidak mendukung seed/reset.

## 3. Pemeriksaan kandidat database alternatif

- Kandidat `*.db` di `~/.nutrivillage` dan proyek diperiksa read-only. Selain `nv_demo.db`, ditemukan beberapa backup `nv_demo.bak-*.db` dan database internal Brave/browser (bukan database aplikasi).
- Dua backup (`nv_demo.bak-20261219-151151-pre-5b2a24.db` dan `nv_demo.bak-20261219-161643-pre-5b2a26.db`) memiliki SHA256 persis hash historis `de3147587c61250a1160780e903286f3a93d2d0a36c3a024e56b93e24b87447f`. Backup tersebut adalah kandidat pembanding baseline lama, bukan pengganti DB saat ini.
- Tidak ada database aplikasi lain dengan data NutriVillage yang ditemukan; `backup_db_20261214-005406/nv_demo.db` berukuran 598.016 byte dan hash berbeda (backup lebih lama).

## 4. Perbandingan schema dan konten (DB lama vs sekarang)

- Jumlah tabel: lama 39, sekarang 39; tabel hanya lama=[]; hanya sekarang=[].
- Perbedaan kolom (PRAGMA table_info) per tabel: tidak ada. Schema tabel identik.
- Tabel dengan **hash konten berubah** (11):

| Tabel | Baris lama | Baris sekarang | Perubahan |
|---|---:|---:|---:|
| `family_members` | 3 | 9 | +6 |
| `history_entries` | 7 | 29 | +22 |
| `llm_explanations` | 1 | 3 | +2 |
| `meal_plans` | 79 | 94 | +15 |
| `profiles` | 1 | 5 | +4 |
| `recommendation_items` | 119 | 491 | +372 |
| `recommendations` | 7 | 29 | +22 |
| `refresh_tokens` | 32 | 54 | +22 |
| `shopping_list_items` | 31 | 73 | +42 |
| `shopping_lists` | 2 | 5 | +3 |
| `users` | 3 | 7 | +4 |

- Tabel dengan **konten identik** (28): `anthropometry_standards`, `articles`, `beneficiary_groups`, `budget_policies`, `favorites`, `food_safety_info`, `ingredient_allergens`, `ingredients`, `local_availability`, `local_production_history`, `local_production_records`, `notifications`, `nutrition_facts`, `nutrition_standards`, `nutrition_variants`, `price_history`, `price_verifications`, `prices`, `recipe_food_safety`, `recipe_ingredients`, `recipe_nutrition`, `recipes`, `regions`, `schools`, `scraper_runs`, `seasonal_availability`, `sppg_officers`, `system_config`.
- Tabel referensi/data master aplikasi seperti `ingredients` (73), `nutrition_facts` (73), `recipes` (57), `recipe_ingredients` (269), `prices` (72), `local_availability` (49), `seasonal_availability` (516), `ingredient_allergens` (0), `local_production_records` (0) tidak berubah konten.
- Perubahan hanya/tutamanya pada tabel buatan pengguna/runtime aplikasi: `users` 3→7, `profiles` 1→5, `family_members` 3→9, `refresh_tokens` 32→48, `recommendations` 7→29, `recommendation_items` 119→491, `history_entries` 7→29, `meal_plans` 79→94, `shopping_lists` 2→5, `shopping_list_items` 31→73, `llm_explanations` 1→3.

## 5. Bukti waktu dan aktivitas

- Timestamp DB (UTC) pada tabel runtime menunjukkan aktivitas baru 2026-12-10 s.d. 2026-12-20; `recommendations.created_at` maksimum `2026-12-20 16:15:27` = 23:15:27 waktu lokal, tepat dengan mtime file DB `2026-12-20T23:15:27` dan log backend yang mencatat request setelah backend dimulai 23:12:06 lokal.
- Log backend memuat `POST /api/v1/auth/login`, `GET /api/v1/recipes`, `POST /api/v1/recommendations/keluarga?mode=komponen`, `GET /api/v1/meal-plans`, dan request profil; log tidak memuat perintah migrasi/seed/reset.
- `SEED_CONTENT=0`, `RESET_DATA=0`, `SEED_DEMO_ACCOUNTS=0`; schema tidak berubah; hanya tabel runtime/user yang berubah; tidak ada bukti korupsi atau importer error.

## 6. Kesimpulan forensik

1. **Lokasi DB benar** dan aplikasi memang memakai SQLite `~/.nutrivillage/nv_demo.db`.
2. **Drift bukan korupsi yang terbukti dan bukan seed/migrasi/importer** yang terbukti: schema sama, tabel referensi identik, seed/reset nonaktif, dan perubahan terlokalisasi pada tabel user/runtime dengan timestamp aktivitas aplikasi.
3. **Bukti kuat** mengarah ke aktivitas runtime aplikasi (login/registrasi/penggunaan rekomendasi, meal plan, riwayat, daftar belanja) antara 10–20 Desember 2026; backend aktif mulai 23:12 dan menulis DB pada 23:15:27 lokal.
4. **Yang belum dapat dipastikan:** identitas pelaku/request individual dan baseline resmi yang harus dipakai untuk integrasi. Ini tetap **UNRESOLVED_DATABASE_DRIFT** sampai manusia menetapkan baseline (HD-DB-001).
5. **Rekomendasi:** jangan reset/restore/seed; jangan menganggap DB ini sama dengan DatasetV2; bekukan penulisan DB saat integrasi direncanakan; tetapkan baseline resmi dan lakukan backup terpisah sebelum tindakan apa pun. Backup lama `de314...` tersedia sebagai referensi historis, bukan untuk restore otomatis.

## 7. Dampak terhadap DatasetV2 dan integrasi

- DB tetap memakai skema legacy `ingredients.id/code` (kode B001, B002,...) dan `recipes` 57, `recipe_ingredients` 269, `local_availability` 49, `seasonal_availability` 516; DatasetV2 memakai 73 ID BP0001–BP0073, 120 resep, 625 komponen, 10 observasi lokal. **DB development bukan salinan DatasetV2**.
- Integrasi tidak boleh dimulai sampai HD-DB-001 diputuskan dan baseline/rencana importer disetujui; stage ini tidak mengubah DB.
