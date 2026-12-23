# 05 — Importer Architecture (Rancangan)

Tanggal: 2026-12-21T00:16:42

## Posisi importer
- **Jangan memakai** `app/services/dataset_import.py::impor_teks` untuk dataset final; ia kontrak dataset legacy (01_menu_komponen/02_bahan_gizi/B001/M001).
- Buat service baru `app/services/final_dataset_import.py` + CLI `scripts/import_final_dataset.py` (atau nama setara) yang hanya membaca file final tervalidasi; importer lama tetap untuk dataset lama, tidak dihapus.

## File yang diimpor / tidak diimpor
| File final | Perlakuan | Target |
|---|---|---|
| `02_master_bahan_pangan.csv` | IMPORT utama | ingredients + ingredient_id_map |
| `03_komposisi_gizi.csv` + `03b_status_nutrisi_per_atribut.csv` | IMPORT utama | nutrition_facts + nutrition_attribute_status |
| `01_master_hidangan.csv` + `04_resep_bahan.csv` | IMPORT utama | recipes + recipe_ingredients + recipe_id_map |
| `05_harga_bahan.csv` | IMPORT utama | prices |
| `06_ketersediaan_bahan_lokal.csv` | IMPORT utama lokal | local_production_records |
| `06b_ketersediaan_musiman.csv` | IMPORT evidence | seasonal_evidence |
| `07_alergen_bahan.csv` + `07b_alergen_komponen.csv` | IMPORT utama | allergen_final_evidence (+ sinkronisasi token engine yang disetujui) |
| `04b_resep_kandidat_perubahan.csv` | **JANGAN** impor aktif | file review/evidence saja |
| `arsip/*_DEPRECATED.csv` | **JANGAN** impor | arsip |
| `08_referensi_sumber_data.csv`, README | dokumentasi/evidence | tidak diimpor |

## Alur importer
1. **Preflight read-only**: baca manifest/header/hash/count; tolak jika file wajib tidak ada, header berubah, count baseline berbeda, atau ada arsip/kandidat di daftar aktif.
2. **Dry-run**: parse penuh ke struktur sementara, validasi 100% baris, FK, unique, NULL, enum status, count, existing DB; tidak menulis DB; menghasilkan laporan JSON/CSV per file/baris.
3. **Begin transaction**: satu transaksi per domain atau total; buat batch `dataset_import_batches`; urutan dependency: master → nutrition/atribut → harga → resep/komponen → lokal → musiman → alergen → mapping.
4. **Idempotensi**: kunci `dataset_version + canonical ID`; upsert hanya baris final; jangan menyentuh baris legacy; batch UUID/checksum mencegah import ganda.
5. **Post-validate sebelum commit**: count per tabel, FK orphan 0, NULL count sesuai, 73 ID/79 komponen, eligibility gate, data formula tidak berubah; gagal → rollback total.
6. **Audit report**: tulis batch summary/row counts/errors; dry-run tidak commit dan tidak membuat data bisnis.

## Aturan khusus
- NULL tidak pernah diubah 0; 412 sel kosong tetap NULL; BP0012 BDD NULL.
- Alergen: baca 07/07b; BP0030/BP0044 semua komponen; BP0009/BP0010 eksplisit; BP0032 UNKNOWN; cross-contact 73/73 UNKNOWN; not_guaranteed_free=ya; NO_KNOWN_ALLERGEN bukan bebas.
- Harga: `wilayah_operasional` MADIUN_LOCAL untuk Kab+Kota (BP0066 Kota = local), PROXY untuk Jatim; status/eligibility disimpan; UNVERIFIED tidak untuk biaya final.
- Resep: 04b tidak aktif; 9 kandidat tidak mengubah kuantitas; direct serving disimpan; yield NULL dipertahankan.
- **Jangan mengubah** importer lama/route lama pada stage perencanaan; implementasi baru butuh review/persetujuan terpisah.
