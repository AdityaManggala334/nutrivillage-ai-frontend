# 10 — Import Validation Test Plan

Tanggal: 2026-12-21T00:16:42

## Target baseline
73 bahan; 73 komposisi; 1.314 atribut; 120 menu; 625 komponen; 9 kandidat (tidak aktif); 73 harga; 10 lokal; 74 musiman; 73 alergen; 79 komponen alergen. Semua test dijalankan pada salinan DB/sandbox terlebih dahulu.

## Test wajib
| ID | Test | Kriteria lulus |
|---|---|---|
| IMP-01 | Preflight manifest/header/count | Semua 11 count baseline cocok; file final tidak berubah hash; 04b/arsip ditolak sebagai sumber aktif |
| IMP-02 | Dry-run tanpa tulis | DB hash/row count sebelum = sesudah; laporan error/baris tersedia |
| IMP-03 | Mapping ID | 73/73 BP↔legacy B001–B094 dari `id_bahan_lama`; tidak ada mapping nama; BP0045/BP0070 dua ID |
| IMP-04 | FK | 0 orphan untuk nutrition/attribute/recipe/ingredient/price/allergen/local yang terpetakan; 9 lokal NULL tetap NULL |
| IMP-05 | NULL gizi | 412 sel kosong tetap NULL; BP0012 BDD NULL; tidak ada coercion 0/100 |
| IMP-06 | Status/eligibility | Semua 03b/05/04/07 status/eligibility tersimpan persis; 184 atribut QUARANTINED; 8 DISPLAY_ESTIMATE_ONLY; 51 harga DISPLAY_ONLY |
| IMP-07 | Multi-alergen | 79 komponen tersimpan; BP0030/BP0044 tidak kehilangan komponen; BP0009/BP0010 ada; BP0032 UNKNOWN; cross-contact 73/73 UNKNOWN; not_guaranteed_free 73/73 |
| IMP-08 | Harga/wilayah | 23 MADIUN_LOCAL, 50 PROXY_JAWA_TIMUR; status VERIFIED/REVIEWED/UNVERIFIED tepat; BP0066 local; tidak ada harga hilang jadi 0 |
| IMP-09 | Resep/status | 120 menu/625 komponen; 3 B/8 C/109 D; 20 direct serving; 04b tidak aktif; kuantitas asli; yield NULL |
| IMP-10 | Lokal/musim | 10 observasi; 1 FK (LOC010 BP0069); 9 NULL; 10 MADIUN_LOCAL; 74 seasonal evidence; hanya BP0001 DISPLAY_ONLY |
| IMP-11 | Idempotensi | Import kedua tidak menambah duplikat/row; batch checksum sama ditolak/dilewati dengan laporan |
| IMP-12 | Rollback/failure | Simulasi error di tengah transaksi → rollback penuh; backup/restore hash sama |
| IMP-13 | Laporan audit | `dataset_import_batches`/error report memuat counts, checksum, status, durasi |
| IMP-14 | Skema/ORM | Model vs DB tervalidasi; `bdd_percent` nullable; semua kolom baru sesuai |
