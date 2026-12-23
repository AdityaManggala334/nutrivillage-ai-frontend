# 06 — SQLite Foreign Key Runtime

## Implementasi
- `app/db/session.py`: event listener SQLAlchemy `connect` pada engine SQLite menjalankan `PRAGMA foreign_keys=ON` untuk setiap koneksi baru. Tidak ada perubahan skema/data.
- Proses live PID 891083 memuat source ini (terbukti `/ready` 200 dan source terbaru); pengujian FK dilakukan pada copy DB terisolasi `/tmp/opencode/nv_5b320_fk.db` dengan engine/konfigurasi yang sama.

## Hasil uji
| Uji | Hasil |
|---|---|
| `PRAGMA foreign_keys` koneksi baru | **1** |
| Insert orphan `family_members(user_id=999999)` | **REJECTED** — `IntegrityError` |
| Rollback | Berhasil; count family_members 9 → 9 |
| Integrity check copy | `ok` |
| DB aktif | Tidak berubah oleh uji FK; integrity ok, foreign_key_check 0 |
| Orphan check seluruh relasi utama | 0 |

Bukti: `logs/sqlite_fk_runtime.json`, `logs/db_integrity.json` (Stage 5B.3.19) + `logs/final_state.json`.

## Status: **RUNTIME_VERIFIED (kode aktif; uji insert orphan pada copy terisolasi)**
- Catatan: PRAGMA bersifat per-koneksi; engine live yang baru sudah menerapkannya. Koneksi lama dari proses PID lama sudah berakhir saat restart.
