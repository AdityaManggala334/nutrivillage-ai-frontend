# Executive Summary — Stage 5B.3.13 Importer & Database Integration Planning

Tanggal: 2026-12-21T00:16:42  
Mode: **READ-ONLY ARCHITECTURE PLANNING** — tidak ada database, dataset, source code, schema, ORM, API, frontend, atau recommender yang diubah.

## Keputusan perencanaan
**Status: PASS_WITH_CAVEATS.** Rancangan teknis menutup seluruh blocker P0/P1 dengan strategi yang dapat dieksekusi, tetapi implementasi belum disetujui dan beberapa keputusan operasional tetap OPEN: baseline/freeze DB, persetujuan schema/ORM, backup/rollback, serta ketiadaan mapping resep legacy 1:1. **Integrasi runtime tetap belum boleh dilakukan sebelum Stage 5B.3.14 disetujui dan dijalankan.**

## Fakta sumber
- Dataset final: `DatasetV2/NutriVillage_AI_Dataset_FINAL/` — 16 file; 73 bahan, 73 komposisi + 1.314 atribut, 120 menu/625 komponen, 73 harga, 10 lokal + 74 musiman, 73 alergen + 79 komponen. Hash agregat final tidak berubah: `6adc8730ac23b7922ab5583f5ad5e49ecaf385e1c3d3237fe39dc85425cefef7`.
- Audit Stage 5B.3.12: 15 temuan (P0=5, P1=7, P2=3); 12 blocker OPEN.
- Source code backend/frontend tidak berubah sejak Stage 5B.3.12: backend `d9fb8176c2c9d47010d68f0004cb4abed5f291a40cac38567e4908ca02c23c54`, frontend `fd0a01bd6efe3a9cd6bfe8f5bc755390d68dcf637fc5d068b58bbbd9ed2979b1`.
- Database read-only snapshot: `6cf218ce8e05487b0647fde056abf6d0d9e748fc1a74f0eaf7083cbe49da7063` (712704 byte, mtime `2026-12-20T23:32:32.743565`).

## Solusi utama yang dirancang
1. **ID legacy**: 73/73 `id_bahan_lama` cocok dengan DB `ingredients.code` (B001–B094); buat tabel mapping eksplisit, pertahankan baris legacy, tambahkan baris final baru dengan code BP0001–BP0073; jangan merge BP0045/BP0070 dan jangan hapus histori.
2. **Resep**: DB legacy 57 resep M001–M057 tidak dipetakan spekulatif ke 120 resep final (hanya 2 nama exact, tidak cukup); buat resep final baru `FNL-<id_hidangan>`, pertahankan resep/histori lama, mapping legacy hanya bila diverifikasi manusia.
3. **Schema/ORM**: migrasi additive — kolom status/eligibility/wilayah/direct serving/versi, `bdd_percent` nullable, tabel `nutrition_attribute_status`, `allergen_final_evidence`, `seasonal_evidence`, `ingredient_id_map`, `recipe_id_map`, `dataset_import_batches`; tanpa mengubah formula.
4. **Importer**: importer baru membaca header final dan 07b, mempertahankan NULL/status/eligibility/multi-alergen, menolak 04b/arsip sebagai data aktif, dry-run tanpa tulis.
5. **Safety gate**: backend menjadi sumber kebenaran; QUARANTINED/DISPLAY_ONLY/NOT_AVAILABLE/ESTIMATED/proxy/UNKNOWN tidak boleh masuk kalkulasi aktif atau tampil menyesatkan.
6. **Backup/rollback**: backup penuh + checksum + uji restore pada salinan + freeze runtime + transaksi per batch + validasi pasca-import.

## Yang belum diputuskan / OPEN
- Persetujuan manusia untuk baseline DB dan pelaksanaan migration/import (Stage 5B.3.14 belum dijalankan).
- Mapping resep legacy M001–M057 ke resep final: tidak ada 1:1; harus dipertahankan terpisah.
- File `04c_katalog_hidangan_final.csv` disebut README 5B.3.11 tetapi tidak ada; status menu sudah ada di 01_master_hidangan final (FND-015, P2).

## Langkah berikutnya
Tinjau dan setujui rancangan; setelah persetujuan eksplisit, jalankan **Stage 5B.3.14** sesuai `14_STAGE_5B314_IMPLEMENTATION_PROMPT.md`. **STOP — Stage 5B.3.13 tidak menjalankan implementasi.**
