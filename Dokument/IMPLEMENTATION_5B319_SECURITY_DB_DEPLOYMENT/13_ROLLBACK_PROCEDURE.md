# 13 — Rollback Procedure (manual, belum dijalankan)

## Database (SQLite development)
1. Hentikan backend yang menulis DB (jangan ada koneksi aktif).
2. Simpan DB aktif saat ini sebagai salinan baru (jangan overwrite backup).
3. Verifikasi backup: SHA256 harus `1483bd12798aec4e262eb797411c6a434f0def14fedff24c0137eb5e81d396b5` untuk `backups/nv_demo_pre_5b319.db`; integrity_check `ok`.
4. Restore ke file sementara, cek checksum + integrity + foreign_key_check; baru salin ke lokasi DB aktif.
5. Jalankan `/health`, login, GET `/api/v1/recipes`, cek counts lama.
6. Database aktif saat ini tidak berubah sejak baseline (`9b1f65d4e15de6bcc86e8c4ffbc55abb95807323035eab447e9d060b1c73ed7f`), sehingga rollback DB belum diperlukan kecuali ada perubahan runtime setelah stage.

## Source code (tanpa Git)
Karena bukan repo Git, tidak ada `git revert`. Sebelum deploy berikutnya, buat arsip salinan file yang akan diubah. Untuk Stage 5B.3.19, perubahan source hanya:
- `app/main.py` (handler validasi redaksi);
- `app/db/session.py` (listener FK SQLite);
- `tests/test_auth_session.py` (2 test tambahan);
- `.env.example` frontend (field ImageKit dikosongkan).
Kembalikan file-file tersebut dari arsip pra-deploy bila perlu; jangan menghapus backup atau data.

## Frontend
- Build terakhir sukses; bila deployment frontend gagal, arahkan kembali ke artefak build sebelumnya atau checkout rilis yang disetujui (perlu repo/artefak terkelola).
- Cookie sesi dapat dihapus klien; pencabutan server dilakukan lewat logout `all_devices=true` / naikkan `token_version` jika diperlukan.

## Kriteria rollback
Health check gagal, error 5xx massal, login/RBAC rusak, data integrity gagal, atau kebocoran secret. Catat waktu, versi, dan langkah di log operasi.
