# 08 — Laporan Perubahan Database

## Backup & restore
- Backup penuh sebelum migrasi: `/home/amputra/.nutrivillage/nv_demo.bak-20261222-171148-pre-5b323.db`; SHA256 `bea8460d034aa885be3186ad24f0c9acfb865a9320adbd98a449dc86c24006cf`; ukuran 1552384 byte.
- Verifikasi restore: salinan backup dibuka di temp, `pragma integrity_check=ok`, counts `prices=147`, `scraped_prices=105` sesuai baseline. SHA256 backup dicatat di `logs/backup_sha256_5b323.txt`.
- DB aktif tidak diubah sebelum backup & uji salinan (`/tmp/opencode/nv_copy_5b323.db`) lulus dry-run, apply, dan apply kedua idempoten.

## Migrasi additive (`scripts/migrate_5b323_price_admin.py`)
- Dry-run tidak mengubah schema; `--apply` menambah:
  - `prices` 13 kolom: `source_name`, `source_date`, `collected_at`, `original_price`, `original_unit`, `normalized_price`, `normalized_unit`, `location`, `verification_status`, `expires_at`, `normalization_note`, `import_key`, `is_active` + unique index `uq_prices_import_key`.
  - `scraped_prices` 12 kolom metadata/normalisasi yang sama (tanpa import_key/is_active).
  - 4 tabel baru: `market_vendors`, `market_menus`, `market_price_observations`, `market_price_status_history` (+ index/unique constraint).
- Backfill: `prices` 147 baris (verification_status, source_name, original, location, is_active; normalized 147); `scraped_prices` 105 baris (92 ternormalisasi, 13 tidak terkonversi; verification_status 102 UNVERIFIED, 2 REVIEWED, 1 REJECTED). `source_date` hanya diisi dari `recorded_date` untuk baris non-LEGACY; LEGACY dibiarkan NULL.
- Kolom lama diverifikasi identik vs backup: `old_columns_preserved.prices=true`, `old_columns_preserved.scraped_prices=true`.

## Impor data (`scripts/import_5b323_market_prices.py`)
- Impor ke DB aktif (setelah migrasi): bahan `inserted=0, skipped=105` (semua sudah ada; tidak duplikat); siap santap `vendors_created=7, menus_created=138, observations_created=138, skipped=0`.
- Uji ulang dengan CSV final: bahan `inserted=0, skipped=105`; siap santap `created=0, skipped=138` — idempoten.
- Data pasar existing dipertahankan; tidak ada drop/truncate/reset/seed.

## Kondisi DB before → after
| Entitas | Sebelum | Sesudah |
|---|---:|---:|
| Tabel | 47 | 51 |
| `prices` | 147 | 147 |
| `price_history` | 2 | 2 |
| `price_verifications` | 2 | 2 |
| `scraped_prices` | 105 | 105 |
| `market_vendors` | 0 | 7 |
| `market_menus` | 0 | 138 |
| `market_price_observations` | 0 | 138 |
| `market_price_status_history` | 0 | 138 |
| `price_history` / observasi dihapus | — | 0 |

- Integrity akhir `ok`; FK check 0 baris; SHA256 DB final **`a222441608aa704361e7a40f4bd29892a4f3750a16d342bc9a688ea7c80e0e63`**.
- Migrasi hanya diuji pada SQLite; MySQL/TiDB belum diuji dan tidak diklaim kompatibel.
