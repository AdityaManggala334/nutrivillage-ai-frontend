# 15 — Full Regression Report

Tanggal: 2026-12-21T03:25:50

## Backend
- Perintah: `.venv/bin/python -m pytest -q --disable-warnings`
- Hasil: **608 passed, 2 warnings in 90.27s** (exit 0); log `logs/pytest.log`.
- Test bertambah 2 dari Stage 5B.3.18 (606 → 608); tidak ada test lama dihapus/dilemahkan.
- Mencakup auth/session, rate limit, RBAC, planning/meal plan/shopping list, recommender/SAW/ANDIL/GGL/biaya/sesi, migrasi, data quality, SPPG assignment/registration, API schema.

## Frontend
| Perintah | Hasil | Log |
|---|---|---|
| `npm run typecheck` | exit 0 | `logs/frontend_typecheck.log` |
| `npm run lint` | exit 0; 0 error, 14 warning (img/no-img-element, unused Button) | `logs/frontend_lint.log` |
| `npm run build` | exit 0; Next 15.5.25 production build sukses | `logs/frontend_build.log` |
- Build dijalankan in-place setelah source tidak berubah; server live tetap 200 pada `/login` dan `/recipes/154`.
- Tidak ada perubahan source frontend; warning lint adalah warning yang sudah ada dan tidak menggagalkan build.

## API dan runtime (live, kode lama)
- `/health` 200; `/api/v1/recipes` 200 (120 final; 109/8/3); `/api/v1/ai/health` 200; `/recipes/154` 200 via frontend.
- `/api/v1/profile` tanpa auth 401; `/api/v1/users` role 403/403/200; CORS lokal allow / asing reject; 404/405/422 sesuai.
- AI fallback Stage 5B.3.18 tetap berlaku (provider aktif tetap NOT_TESTED).

## Isolasi remediasi (source terbaru, DB salinan)
- Validasi password 422 tidak menggemakan input: PASS.
- FK SQLite `PRAGMA foreign_keys=1`: PASS.
- IDOR meal plan delete → 403, tetap ada; shopping patch/delete → 404; cross-org SPPG list hanya sekolah sendiri, GET/PATCH sekolah lain 403; admin 200: PASS.
- Log: `logs/authorization_iso.json`.

## Database
- Integrity `ok`; foreign_key_check 0; hash tidak berubah `9b1f65d4e15de6bcc86e8c4ffbc55abb95807323035eab447e9d060b1c73ed7f`; backup/restore hash `1483bd12798aec4e262eb797411c6a434f0def14fedff24c0137eb5e81d396b5`; dataset final 16/16 hash cocok dan UJI 7/7 hash inti cocok.

## Tidak dijalankan
- Uji runtime MySQL 8/TiDB; uji provider LLM aktif/timeout; load/concurrency test; screenshot UI (tidak diperlukan untuk stage keamanan); deploy.
