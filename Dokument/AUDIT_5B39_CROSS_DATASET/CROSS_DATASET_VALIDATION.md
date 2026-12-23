# Validasi Audit Cross-Dataset — Stage 5B.3.9

Tanggal: 2026-12-20T19:46:22  
Folder output: `Dokument/AUDIT_5B39_CROSS_DATASET/`  
Sifat: **READ-ONLY AUDIT**

## 1. Prosedur

1. Discovery filesystem aktual: seluruh 13 file DatasetV2, 13 sumber referensi, 9 folder hasil AUDIT_5B31/S32/S33/S34/S35/R351/S36/S37/S38; nama folder aktual diverifikasi.
2. Baseline: hash SHA256 seluruh file input (Dataset, DatasetV2, folder Dokument sebelum AUDIT_5B39, source code non-dependency, DB) + ukuran + mtime DB; Git status dicoba.
3. Load CSV aktual (UTF-8 BOM, delimiter terdeteksi); inventarisasi jumlah baris, kolom, ID unik/duplikat/kosong, hash.
4. Auditing: relasi/FK, identitas, satuan/kondisi/BDD/berat/yield, provenance, distribusi status, risiko perhitungan, konsistensi hasil S32–S38 terhadap asli/snapshot/changelog/validation/final report.
5. Output 13 file ditulis hanya di folder ini; tidak ada penulisan ke file asli, companion, DB, atau source code.
6. Setelah output selesai: hash seluruh input dicek ulang dan dibandingkan dengan baseline.

## 2. Hasil pengujian

| # | Uji | Hasil | Bukti |
|---|---|---|---|
| 1 | Semua file utama berhasil diinventarisasi | **LULUS** | 131 file tercatat; 13/13 file CSV DatasetV2 ada; 6 file inti ada; 7 companion dan 8 snapshot ditandai |
| 2 | Tabel penilaian 73 ID unik = master | **LULUS** | 73 baris; 73 id_bahan unik; set = BP0001–BP0073 |
| 3 | ID gizi dan harga lengkap | **LULUS** | 73/73 id_bahan ada di 03 dan 05; 0 orphan |
| 4 | Resep valid | **LULUS DENGAN CATATAN** | 625 baris; 625 pasangan id_resep+id_bahan unik; 120/120 menu; 45/73 bahan; 28 bahan tidak dipakai; 18 baris P0 identitas ambigu dari S34 |
| 5 | Relasi alergen | **GAGAL SEBAGAI DATA ASLI; tercatat** | 73 baris/71 id_bahan unik; BP0009/BP0010 hilang; BP0030/BP0044 2 baris; companion S38 73/73 ID unik |
| 6 | Relasi lokal | **TIDAK LENGKAP; tercatat** | 10/10 id_bahan kosong; 10 id_observasi unik; S37 mapping terpisah tidak diterapkan |
| 7 | BP0009 dan BP0010 ditangani | **LULUS DI AUDIT** | Tanpa baris di 07 asli (bukan bebas alergen); S38 companion mengisi 73/73; status NO_KNOWN_ALLERGEN/REVIEWED + cross-contact UNKNOWN |
| 8 | Duplikasi BP0030/BP0044 diperiksa | **LULUS DI AUDIT** | 2 baris/ID adalah komponen berbeda, bukan duplikasi identik; kedua komponen dipertahankan di analisis; S38 notification companion 1 baris/ID |
| 9 | Kandungan UNKNOWN tidak diubah menjadi bebas | **LULUS** | 09 tag_alergi mismatch 59/120 dicatat; 07 59 unknown/14 kandidat generik -> S38 tetap 59 NO_KNOWN_ALLERGEN (bukan jaminan bebas) + 1 UNKNOWN + 13 CONTAINS; not_guaranteed_free 73/73; cross-contact 73/73 UNKNOWN |
| 10 | Kontaminasi silang dipisah dari intrinsik | **LULUS** | 07 cross-contact 73/73 belum_diketahui; S38 cross-contact 73/73 UNKNOWN; 0 NO_CROSS_CONTACT_RISK; 0 bukti MAY_CONTAIN spesifik |
| 11 | 09 historis dicek terhadap 04+S38 | **GAGAL KONSISTENSI; tercatat** | 59/120 mismatch; 4 menu "Tidak Ada" berisi alergen turunan; 13/13 angka lokal berbeda; MBG True 120 vs master kosong 120 |
| 12 | Satuan/BDD/yield diperiksa | **LULUS DENGAN CATATAN** | BP0033 satuan kosong (77 baris); 40 baris ml tanpa density; 585 baris g kotor=bersih; 625 baris yield tidak tersedia; BP0012 BDD kosong |
| 13 | Provenance dan status diperiksa | **LULUS DENGAN CATATAN** | 3/73 gizi verified; 51/73 harga UNVERIFIED; 73/73 cross-contact UNKNOWN; sumber: S36 19, S37 14, S38 13; status conflict master vs S33; 0/73 verified allergen label pabrik |
| 14 | Tidak ada perubahan file asli/companion/DB | **LULUS** | 0 file berubah; hash agregat 5 kelompok identik; DB SHA sebelum = sesudah = True |
| 15 | Tidak ada perubahan source code/schema/migration | **LULUS** | hash agregat backend/frontend non-dependency identik; tidak ada penulisan code/schema/migration |
| 16 | Snapshot asli byte-identik | **LULUS DENGAN CATATAN** | S33/S34/S35/S36/S37/S38 snapshot identik; S32 snapshot TIDAK byte-identik (CRLF 17.930 vs 17.856; parsed rows identik) -> ANO-020 |
| 17 | Companion tidak tertukar dengan dataset utama | **LULUS** | 07_alergen_bahan.csv tetap asli; 07_alergen_bahan_remediated.csv adalah companion; inventory menandai role/companion; tidak ada penimpaan |
| 18 | Semua output wajib dibuat | **LULUS** | 13/13 file ada; lihat daftar di bawah |
| 19 | Database tidak berubah selama audit | **LULUS** | SHA256 sebelum `7aac9943638ef3d14f4b5913cc5b14930203e7928b0e02a4e5b892dc0aede622` = sesudah `7aac9943638ef3d14f4b5913cc5b14930203e7928b0e02a4e5b892dc0aede622`; hash berbeda dari laporan lama sebelum audit (ANO-033) |
| 20 | Git status tercatat | **N/A** | root/backend/frontend bukan repositori Git; branch/commit N/A; bukti memakai manifest SHA256 |

## 3. Konsistensi hasil remediasi terhadap laporan

- **S32:** 73 baris/ID; perubahan aktual 1 nama, 38 latin, 15 kondisi, 55 catatan = laporan; status_data tetap 73 unverified; snapshot byte berbeda (CRLF) meskipun parsed rows identik.
- **S33:** 73 baris/ID; nilai gizi tidak berubah; status/sumber/catatan berubah; 3 verified, 26 estimated, 44 unverified; snapshot byte-identik; 3 verified konflik dengan master asli 73 unverified.
- **S34:** 625 baris; tetapi 0 cell berubah; companion dan snapshot byte-identik dengan 04 asli; laporan "tidak ada perubahan data" sesuai.
- **S35:** 625 baris; 9 kuantitas/berat berubah, 38 metode, 135 changelog, 7 resep; snapshot byte-identik; sesuai laporan; **S351** kemudian menandai 7/7 perubahan NEEDS_HUMAN_REVIEW dan 38 menu downgrade; laporan S35 masih menyebut 1 snippet vs S351 7/7 halaman penuh; companion status_resep tetap draft 625/625.
- **R351:** 120 menu; 98 FULL_PAGE_VERIFIED + 1 OFFICIAL_DOCUMENT_VERIFIED + 11 URL_ACCESSIBLE_BUT_INCOMPLETE + 10 INACCESSIBLE; 38 perubahan match; 7 NHR; 17 VALIDATED/21 VALIDATED_WITH_CAVEAT; 120/120 yield UNKNOWN; tidak menimpa S35.
- **S36:** 73 baris; 22 berubah vs 51 tetap; 9 VERIFIED/13 REVIEWED/51 UNVERIFIED; 22 Kab/1 Kota/50 Jatim; snapshot byte-identik; 19 sumber (5 primary/1 official secondary/10 secondary/2 snippet/1 inaccessible); sesuai laporan.
- **S37:** 73 asesmen; 10 observasi; 66 baris audit; 14 sumber (7 primary/1 official secondary/5 secondary/1 inaccessible); snapshot byte-identik; 30 produksi/21 pasar/14 both/1 seasonal; status LULUS DENGAN CATATAN; sesuai laporan.
- **S38:** snapshot byte-identik; companion 73 ID unik; 13 CONTAINS/1 UNKNOWN/59 NO_KNOWN; 42 VERIFIED/30 REVIEWED/1 UNVERIFIED; 73/73 cross UNKNOWN; 73/73 not_guaranteed_free; 79 component evidence; 6 duplicate/missing issues; sesuai laporan hingga tanggal audit.

## 4. Keterbatasan validasi

- Tidak ada akses ke aplikasi runtime/UI, pengukuran laboratorium, densitas, BDD aktual, yield masak, atau label pabrik.
- Pemeriksaan 09 historis memakai turunan alergen dari S38 + pemetaan resep 04 saat ini; perbedaan adalah bukti inkonsistensi data, bukan diagnosis medis.
- Audit tidak dapat menjelaskan penyebab drift DB sebelum audit; hanya mencatat hash, ukuran, mtime, dan row count read-only.
- Rekomendasi prioritas tidak menetapkan keputusan identitas/integrasi; semua perlu review manusia.

## 5. Status akhir validasi

**LULUS DENGAN CATATAN** — seluruh prosedur audit selesai, 13 output tersedia, tidak ada perubahan file input/database/source code selama audit. Dataset **belum siap integrasi** karena 33 anomali (3 P0, 17 P1, 9 P2, 4 P3) dan 31 risiko perhitungan. **STOP; tidak memulai Stage 5B.3.10 dan tidak mengintegrasikan hasil.**

## 6. Daftar output

1. `CROSS_DATASET_FILE_INVENTORY.csv`
2. `CROSS_DATASET_ID_INTEGRITY.csv`
3. `CROSS_DATASET_FOREIGN_KEY_AUDIT.csv`
4. `CROSS_DATASET_INGREDIENT_IDENTITY_AUDIT.csv`
5. `CROSS_DATASET_UNIT_CONDITION_AUDIT.csv`
6. `CROSS_DATASET_PROVENANCE_AUDIT.csv`
7. `CROSS_DATASET_QUALITY_STATUS_AUDIT.csv`
8. `CROSS_DATASET_CALCULATION_RISK_REGISTER.csv`
9. `CROSS_DATASET_ANOMALY_REGISTER.csv`
10. `CROSS_DATASET_REMEDIATION_PRIORITY.csv`
11. `CROSS_DATASET_INTEGRITY_SNAPSHOT.md`
12. `CROSS_DATASET_VALIDATION.md`
13. `CROSS_DATASET_FINAL_REPORT.md`
