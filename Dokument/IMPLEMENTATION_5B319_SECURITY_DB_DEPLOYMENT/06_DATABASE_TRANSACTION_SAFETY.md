# 06 — Database Transaction Safety

## Review kode
- SQLAlchemy `SessionLocal`: `autoflush=False`, `autocommit=False`, `expire_on_commit=False`; `get_db` menutup sesi di `finally`. `pool_pre_ping=True`, `pool_recycle=280`, `connect_timeout=10` untuk MySQL; SQLite tanpa timeout khusus.
- Operasi multi-langkah memakai `commit`/`rollback`; error integritas register melakukan `rollback` sebelum 400; penyimpanan penjelasan AI gagal tidak menggagalkan respons (rollback + warning).
- Meal plan upsert: cek resep dulu, hapus slot yang sama dalam scope user/week/day/slot lalu insert, commit; kepemilikan diverifikasi sebelum delete (`entry.user_id != user.id` → 403).
- Shopping list: ownership difilter `ShoppingList.user_id == user.id`; item filter `list_id == list.id`; PATCH/DELETE item milik user lain → 404; total dihitung ulang setelah delete.
- Register/login/refresh: refresh lama dicabut dalam transaksi; reuse token mencabut semua sesi + increment token_version.
- Tidak ada raw SQL dari input pengguna; `reset.py` hanya nama tabel dari metadata dan tidak dipanggil (reset_data=0).
- SQLite `journal_mode=delete`; cocok untuk single-process development, bukan konkurensi multi-instance.

## Uji pada salinan terisolasi
- IDOR meal plan delete oleh user lain → 403 dan baris tetap ada (tidak ada mutasi).
- IDOR shopping PATCH/DELETE item user lain → 404; data user lain tidak berubah.
- Uji foreign key: koneksi baru melaporkan `PRAGMA foreign_keys=1`; database bersih dari orphan.
- Backup/restore: integrity_check ok dan checksum identik; restore dilakukan ke file sementara, bukan DB aktif.

## Keterbatasan
- Uji beban tulis bersamaan (concurrent writes), lock timeout, dan isolasi transaksi MySQL/TiDB **NOT_TESTED** (server tidak tersedia).
- Proses live masih memakai engine pra-remediasi; FK enforcement baru aktif setelah restart.
