# 09 — Importer Admin Workflow Report

- Importer final baru tetap tersedia via CLI `scripts/import_final_dataset.py` (preflight/dry-run/idempotent/audit batch).
- Endpoint admin/API untuk upload dataset final **belum diekspos** karena memerlukan authorization khusus, validasi file/hash, dry-run, konfirmasi apply, audit log, dan rollback yang aman; tidak mengorbankan keamanan.
- Importer legacy admin tetap ada dan tidak diubah; tidak digunakan untuk dataset final.
- Rekomendasi: tahap berikutnya menambahkan endpoint admin dengan role khusus + dry-run/apply dua langkah + audit; jangan mengekspos tanpa kontrol tersebut.