# 01 — Dataset Acceptance Report

Tanggal: 2026-12-21T00:07:51

## Kesimpulan
**Dataset final LULUS secara struktural dengan catatan (PASS_WITH_CAVEATS), tetapi integrasi runtime BLOCKED.** File dapat dibaca, encoding/delimiter konsisten, jumlah baseline cocok, ID dan FK internal valid, status kualitas/eligibility tersedia.

## Baseline jumlah data
| Komponen | Ekspektasi | Aktual | Status |
|---|---:|---:|---|
| Master bahan pangan | 73 | 73 | PASS |
| Komposisi gizi | 73 | 73 | PASS |
| Atribut nutrisi | 1.314 | 1314 | PASS |
| Resep (menu) | 120 | 120 | PASS |
| Komponen resep | 625 | 625 | PASS |
| Kandidat perubahan resep | 9 | 9 | PASS |
| Harga bahan | 73 | 73 | PASS |
| Data lokal | 10 | 10 | PASS |
| Data musiman | 74 | 74 | PASS |
| Alergen utama | 73 | 73 | PASS |
| Komponen alergen | 79 | 79 | PASS |

## Pemeriksaan struktur
- Semua file final terbaca; encoding UTF-8; delimiter koma; header tidak duplikat pada file utama. Format angka memakai titik desimal; status NULL di sel gizi dipertahankan (412 sel kosong).
- Primary key utama: `id_bahan` (73 unik), `id_hidangan` (120 unik), komposit `id_resep+id_bahan` (625 unik), `id_bahan` harga (73), `id_observasi` lokal (10), `id_bahan` alergen (73), `id_bahan` komponen alergen (79 baris).
- FK internal: 03/03b/04/04b/04c/05/07/07b valid; 06 hanya LOC010 yang dipetakan ke BP0069, 9 observasi sengaja kosong. Tidak ada orphan.
- Status kualitas/eligibility: gizi 3 VERIFIED/26 ESTIMATED/44 UNVERIFIED; harga 9 VERIFIED/13 REVIEWED/51 UNVERIFIED; alergen 13 CONTAINS/1 UNKNOWN/59 NO_KNOWN_ALLERGEN; cross-contact 73/73 UNKNOWN; recipes B=3/C=8/D=109; direct serving=17 menu.

## Yang belum diterima untuk runtime
- Struktur final tidak sama dengan kontrak importer lama; lihat `05_IMPORTER_COMPATIBILITY_AUDIT.md` dan `03_DATASET_TO_ORM_MAPPING.csv`.
- Database/ORM saat ini belum memiliki field untuk status kualitas/eligibility final, wilayah operasional, direct serving, atau bukti musiman kualitatif.
- Karena itu **integrasi belum dapat dilanjutkan**.
