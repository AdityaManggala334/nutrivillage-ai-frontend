# 09 — Migration and Rollback Plan

Tanggal: 2026-12-21T00:16:42

## Backup
- Sebelum migration/import: hentikan penulisan aplikasi (dengan izin; jangan hentikan runtime pada stage perencanaan), buat backup penuh DB + hash SHA256 + salinan file migration; verifikasi backup dapat dibuka dan row count/hash sesuai snapshot.
- Uji restore backup ke DB salinan terpisah dan jalankan smoke test sebelum menyentuh DB aktif. Backup minimal 2 salinan (lokal + lokasi terpisah).
- Catat batch UUID, checksum manifest dataset final, versi kode, migration checksum.

## Urutan migration
1. Baseline DB + snapshot/hash + backup.
2. DDL additive (`migrate_p5_final_dataset_schema.py`): kolom/tabel/index/unique; `nutrition_facts.bdd_percent` nullable via rebuild SQLite dengan backup+transaction.
3. Validasi schema/model (`Base.metadata` vs DB) dan smoke test read-only.
4. Seed mapping `ingredient_id_map` (73/73) / `recipe_id_map` (baris baru final, legacy_recipe_id NULL) — bukti tersimpan.
5. Dry-run importer final (tidak menulis).
6. Apply import final dalam transaksi per batch; hentikan jika error/selidik.
7. Post-import validasi (lihat 10) + hitung ulang gizi menu? **Jangan hitung otomatis sampai gate/reviewer menyetujui**; importer tidak boleh mengubah formula.
8. Aktifkan pembacaan final hanya setelah validasi lulus; legacy rows tetap.

## Rollback
- Jika migration gagal: rollback transaksi; jika SQLite rebuild gagal, restore backup penuh (hash harus sama dengan before) dan verifikasi.
- Jika import gagal/validasi pasca-import gagal: rollback transaksi/batch; jika commit parsial tidak dapat dihindari, restore backup; jangan hapus baris legacy.
- Jika discover masalah setelah aktivasi: nonaktifkan `is_active` final / feature flag (tanpa hapus), kembalikan pembacaan ke legacy, pertahankan data final untuk investigasi; restore backup hanya bila data legacy/transaksi terancam.
- Kegagalan parsial: setiap batch atomik; catat error per baris di `dataset_import_errors`; jangan lanjut batch berikutnya tanpa persetujuan.
- Pencegahan import ganda: unique batch checksum + idempotensi canonical ID + cek existing `dataset_version`.

## Larangan stage ini
Semua langkah di atas hanya rencana; **tidak dijalankan** pada Stage 5B.3.13. Tidak ada migration, backup creation, restore, import, seed, reset, atau penulisan DB.
