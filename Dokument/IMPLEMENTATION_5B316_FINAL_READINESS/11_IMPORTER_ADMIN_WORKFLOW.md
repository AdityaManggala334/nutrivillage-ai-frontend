# 11 — Importer Admin Workflow

- Importer final tetap melalui CLI `scripts/import_final_dataset.py` (preflight, dry-run, idempotent, batch audit, validasi); sudah diuji pada Stage 5B.3.14/5B.3.15.
- Endpoint admin/API untuk upload dataset final **tidak diekspos** pada Stage 5B.3.16 karena memerlukan authorization khusus, validasi file/hash, dry-run, konfirmasi apply, audit log, proteksi duplikasi, dan rollback; mengekspos tanpa kontrol tersebut berisiko keamanan.
- Importer legacy admin tidak diubah dan tidak dipakai untuk dataset final. Keputusan: pertahankan CLI + prosedur operator; endpoint admin dapat dibuat pada tahap terpisah dengan desain keamanan.
- Tidak ada perubahan API/admin atau dependency produksi.