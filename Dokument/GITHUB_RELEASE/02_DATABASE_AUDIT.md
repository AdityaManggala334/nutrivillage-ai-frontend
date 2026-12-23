# 02 — Audit Database

## Identifikasi database aktif

Database yang benar-benar digunakan backend dicek dari proses aktif, bukan hanya dari nama file:

- Proses: `uvicorn app.main:app --host 127.0.0.1 --port 8000` dengan working directory `NEW/nutrivillage-ai-backend-main`
- File `.env` proses: `DATABASE_URL=sqlite:////home/amputra/.nutrivillage/nv_demo.db`
- File yang dibuka proses backend: `/home/amputra/.nutrivillage/nv_demo.db` (terkonfirmasi pada file descriptor proses)
- Ukuran saat audit: 1.871.872 byte
- SHA256 saat audit: `d93ca856ca7aee64682dbb4d69c3f4ba0ef71cc2a8a8f8c6b30364f5e73dca77`

Terdapat beberapa backup lama di `~/.nutrivillage/` dan `NEW/Dokument/*/backups/`; semuanya bukan database aktif dan tidak diunggah ke GitHub. Database aktif tidak dihapus, tidak dikosongkan, dan tidak diinisialisasi ulang.

## Pemeriksaan aktif

- Jumlah tabel aplikasi: **51**
- `PRAGMA integrity_check`: **ok**
- `PRAGMA foreign_key_check`: **0 pelanggaran**
- `PRAGMA journal_mode`: `delete`
- `PRAGMA user_version`: `0`
- Tidak ada tabel `alembic_version`; perubahan skema dikelola lewat SQLAlchemy `create_all` + script migrasi/import di `backend/scripts/` (`migrate_p1_...` s.d. `migrate_p5_...`, `migrate_5b323_price_admin.py`, `migrate_scraped_prices_verification.py`).

## Jumlah record tabel utama

| Tabel | Jumlah |
|---|---:|
| `recipes` | 177 |
| `ingredients` | 146 |
| `prices` | 147 |
| `recipe_ingredients` | 894 |
| `nutrition_facts` | 146 |
| `recipe_nutrition` | 177 |
| `market_menus` (harga siap santap) | 138 |
| `market_price_observations` | 138 |
| `market_price_status_history` | 138 |
| `scraped_prices` | 105 |
| `price_history` | 54 |
| `price_verifications` | 53 |
| `market_vendors` | 7 |
| `users` | 8 |
| `profiles` | 6 |
| `family_members` | 12 |
| `meal_plans` | 94 |
| `recommendations` | 48 |
| `recommendation_items` | 662 |
| `shopping_lists` | 5 |
| `shopping_list_items` | 73 |
| `refresh_tokens` | 83 |
| `dataset_import_batches` | 5 |
| `llm_explanations` | 4 |
| `system_config` | 4 |

Status penting Stage 5B.3.23/5B.3.24 tetap ada:

- `recipes.eligibility_resep`: **120 `DEVELOPMENT_CALCULATION`**, 57 kosong (`NULL`) — hasil mode demo `DEMO_FORCE_VERIFY_5B324`
- `prices.status`: **147 `approved`** (harga bahan; termasuk hasil mode demo)
- `market_menus` / harga siap santap: **138**
- `system_config` tetap berisi bobot `weight_nutrition=0.4`, `weight_budget=0.3`, `weight_local=0.15`, `weight_seasonal=0.15`

## Catatan skema/migrasi

- `backend/db/schema.sql` awalnya snapshot DDL MySQL 35 `CREATE TABLE`, sedangkan database SQLite aktif berisi 51 tabel aplikasi. Pada pembaruan lanjutan, `schema.sql` sudah diregenerasi dari model SQLAlchemy menjadi 51 tabel dan beberapa panjang kolom teks disesuaikan untuk MySQL/TiDB.
- Tidak ada migrasi yang dijalankan terhadap database aktif selama rilis ini.
