# Laporan Akhir Remediasi Komposisi Gizi — Stage 5B.3.3

Tanggal: 2026-12-19T16:52:50  
Folder output: `Dokument/REMEDIATION_5B33_NUTRITION_COMPOSITION/`

## 1. Executive Summary

Audit dan remediasi konservatif seluruh **73 komposisi gizi** telah selesai. Nilai numerik tidak ada yang diubah/dikarang; seluruh 73 ID dan 47 kolom struktur asli dipertahankan. Sebanyak **56 nilai pada 3 bahan** (BP0001, BP0002, BP0004) berhasil diverifikasi terhadap salinan lokal `Dataset/TKPI.pdf` edisi 2017 (halaman fisik PDF 16–17, entri AR001/AR006/AP006) dan ditandai `verified` tanpa mengubah angka. Bahan lain dipertahankan sebagai `unverified`/`estimated`/`unknown` sesuai bukti.

Perubahan yang dilakukan hanya pada salinan `03_komposisi_gizi_remediated.csv`: pemetaan status record/sumber ke kosakata kanonik, penambahan referensi verifikasi untuk 3 record, dan catatan provenance; tercatat di `NUTRITION_CHANGELOG.csv` (152 entri). 11 identitas ambigu dan bahan kondisi belum diketahui masuk karantina; BP0045/BP0070 tetap dua ID terpisah dengan komposisi sama (ER070) tanpa penggabungan. File sumber dan database development tidak berubah.

## 2. Baseline Dataset

- Dataset: `DatasetV2/NutriVillage_AI_Dataset_FINAL_UJI`.
- File komposisi: `03_komposisi_gizi.csv` — 73 baris, 47 kolom, 73 `id_bahan` unik, 73 `id_komposisi` unik.
- Snapshot sebelum: `03_komposisi_gizi_snapshot.csv` (byte-identik dengan file asli; SHA256 `bcb4f1580efa660d12efa53ba92d1d941f3612b042469144dcd980541dd14000`).
- SHA256 `03_komposisi_gizi.csv` asli sebelum = sesudah = `bcb4f1580efa660d12efa53ba92d1d941f3612b042469144dcd980541dd14000`.
- Sumber identitas/kondisi: output Stage 5B.3.2 (`02_master_bahan_pangan_remediated.csv`, `INGREDIENT_IDENTITY_DECISIONS.csv`, `INGREDIENT_CONDITION_AUDIT.csv`).
- Baseline status asal: 47 baris `kandidat_langsung_belum_diverifikasi/unverified_historis` (`panganku.csv`), 25 baris `estimasi_proksi_untuk_uji/estimasi_uji_bukan_sumber_terverifikasi`, 1 baris `dihitung_stoikiometri/bukan_tkpi_bukan_analisis_lab`.

## 3. Jumlah Bahan yang Diaudit

**73/73 bahan** diaudit; tidak ada bahan yang dihapus/digabung/ditambah. Seluruh ID dipertahankan dan relasi 1:1 dengan master 73 bahan tetap. Rincian kesesuaian identitas/kondisi per bahan ada di `NUTRITION_IDENTITY_CONDITION_MATCH.csv`.

## 4. Jumlah Nilai Gizi yang Diaudit

**1387 nilai** (73 bahan × 19 parameter: 18 nutrien tersedia + BDD) diaudit per nilai di `NUTRITION_VALUE_AUDIT.csv` dan `NUTRITION_SOURCE_TRACEABILITY.csv`.

Nutrien yang tersedia pada struktur 03: energi, protein, lemak, karbohidrat, serat, kalsium, fosfor, besi, natrium, kalium, tembaga, seng, vitamin B1, vitamin B2, niasin, vitamin A, karoten, vitamin C. Kolom `air_g`, `abu_g`, dan `gula_g` **tidak tersedia** di struktur V2; tidak ditambahkan dan dicatat sebagai ketiadaan data (gula tidak diisi 0).

## 5. Distribusi Status Sebelum dan Sesudah

| Tingkat | Sebelum (kanonik) | Sesudah (kanonik) |
|---|---|---|
| Record 73 bahan | {'unverified': 47, 'estimated': 26} | {'verified': 3, 'unverified': 44, 'estimated': 26} |
| Nilai 1387 | {'unverified': 843, 'unknown': 413, 'estimated': 131} | {'verified': 56, 'unknown': 413, 'unverified': 787, 'estimated': 131} |

- Verified: 56 nilai (3 record).
- Estimated: 131 nilai (record proksi uji dan stoikiometri; sel kosong tetap unknown).
- Unverified: 787 nilai.
- Unknown: 413 nilai (sel kosong; bukan nol).
- Reviewed: 0; not_available: 0 (tidak dibuat tanpa bukti).

## 6. Daftar Nilai yang Berhasil Diverifikasi

Hanya 3 record yang memenuhi syarat sumber primer lokal, identitas, kondisi, basis, dan kecocokan seluruh nilai:

| ID | Bahan | Kode | Hal. PDF | Entri | Sumber tabel | Basis | Hasil |
|---|---|---|---:|---|---|---|---|---|
| BP0001 | Beras giling | AR001 | 16 | Beras giling, mentah | KZGMI-2001 | 100 g BDD | semua nilai tersedia cocok |
| BP0002 | Beras jagung putih | AR006 | 16 | Beras jagung putih, kering, mentah | KZGMI-2001 | 100 g BDD | semua nilai tersedia cocok |
| BP0004 | Bihun | AP006 | 17 | Bihun, mentah | DABM-1964 | 100 g BDD | semua nilai tersedia cocok |

Rincian tiap nilai ada di `NUTRITION_VALUE_AUDIT.csv` dengan `status_nilai_kanonik_sesudah=verified` dan `referensi_verifikasi` yang menunjuk `Dataset/TKPI.pdf` halaman fisik PDF, entri, nama, dan sumber tabel. Nilai kosong pada BP0002 (`vitamin_a_ug`) tetap `unknown`.

## 7. Daftar Nilai yang Berubah dan Alasannya

- **Nilai numerik gizi yang berubah: 0.** Tidak ada penggantian angka, imputasi, interpolasi, atau koreksi paksa; semua `nilai_sebelum` = `nilai_sesudah`.
- Perubahan metadata pada CSV output:
  - 73 baris `status_padanan`/`status_sumber` dinormalisasi ke kosakata kanonik (verified/unverified/estimated) tanpa mengubah angka;
  - 3 baris verified: `sumber_nilai` ditambah referensi `Dataset/TKPI.pdf` dan `catatan` ditambah bukti verifikasi;
  - seluruh perubahan tercatat di `NUTRITION_CHANGELOG.csv` (152 entri: status mapping, penambahan sumber/catatan verifikasi; tidak ada entri perubahan nilai).
- BP0005 Tepung terigu: nilai numerik cocok dengan entri AP025 TKPI.pdf, tetapi kondisi `diolah` masih kandidat Stage 5B.3.2 → tetap `unverified` dan dicatat di anomaly register.

## 8. Daftar Nilai yang Tetap Unverified

- **44 record** sumber historis `panganku.csv` yang belum diverifikasi ke sumber primer; nilai non-kosong berstatus `unverified`, sel kosong `unknown`.
- Daftar record: BP0003, BP0005, BP0006, BP0008, BP0009, BP0010, BP0011, BP0012, BP0013, BP0014, BP0015, BP0016, BP0017, BP0019, BP0020, BP0021, BP0022, BP0023, BP0024, BP0025, BP0026, BP0027, BP0028, BP0029, BP0031, BP0033, BP0036, BP0037, BP0038, BP0039, BP0045, BP0047, BP0049, BP0053, BP0058, BP0060, BP0062, BP0063, BP0067, BP0068, BP0069, BP0070, BP0071, BP0072.
- Alasan: panganku belum terbukti memiliki lineage independen dari TKPI; edisi/URL per baris tidak tersedia; identitas/kondisi sebagian belum terverifikasi; tidak ada sumber primer cukup untuk promosi.
- Selain itu, seluruh bahan karantina tetap tidak diremediasi meskipun nilai lama ada.

## 9. Daftar Nilai Estimated

- **25 record proksi uji** (`estimasi_proksi_untuk_uji`): BP0007, BP0018, BP0030, BP0032, BP0034, BP0035, BP0040, BP0041, BP0042, BP0043, BP0044, BP0046, BP0048, BP0050, BP0051, BP0052, BP0054, BP0055, BP0057, BP0059, BP0061, BP0064, BP0065, BP0066, BP0073.
- **1 record stoikiometri** BP0056 Garam: natrium dihitung dari stoikiometri NaCl murni (39,34%), bukan analisis lab/TKPI; nilai non-kosong berstatus `estimated`, sel kosong `unknown`.
- Catatan: proksi uji dan stoikiometri tidak pernah dilabeli verified; metodologi hanya terdokumentasi sebagai proksi/perhitungan dan tetap perlu diganti dengan sumber primer.

## 10. Daftar Nilai Unknown / Not Available

- **413 nilai unknown** (sel kosong pada 03): rincian per bahan/parameter ada di `NUTRITION_VALUE_AUDIT.csv`; tidak diubah menjadi nol.
- Tidak ada nilai yang ditandai `not_available` karena tidak ada pernyataan eksplisit cakupan; sel kosong diperlakukan `unknown`.
- Parameter yang tidak tersedia pada struktur: `air_g` (tidak ada kolom), `abu_g` (tidak ada kolom), `gula_g` (tidak ada kolom) — dicatat di anomaly register; tidak ditambahkan kolom baru.
- BDD: 1 kosong BP0012 (`unknown`), 45 nilai 100 belum terbukti, 27 lainnya belum terverifikasi (rincian di `INGREDIENT_BDD_AUDIT.csv` Stage 5B.3.2).

## 11. Daftar Bahan Karantina

File `NUTRITION_QUARANTINE_REGISTER.csv` memuat **29 baris** ({'identitas;kondisi': 10, 'kondisi': 16, 'duplikasi;kondisi': 1, 'identitas': 1, 'duplikasi': 1}).
- **11 identitas ambigu wajib:** BP0030 Kecap, BP0034 Balungan sapi, BP0037 Jagung muda, BP0040 Kelapa parut, BP0042 Kikil sapi, BP0046 Pisang kluthuk, BP0050 Asam jawa, BP0052 Cabai, BP0059 Jinten, BP0062 Merica, BP0066 Beras untuk kuah menir.
- **Duplikasi Nanas:** BP0045 dan BP0070 tetap dua ID terpisah; komposisi keduanya sama (sumber kandidat ER070, nilai identik, G0679 sama) tetapi tidak digabung/dianggap identik tanpa bukti; tidak ada perubahan FK.
- **Kondisi belum diketahui:** seluruh bahan dengan kondisi `belum_diketahui` pada master 5B.3.2 juga dikarantina dari perubahan nilai sampai kondisi terverifikasi.
- Tidak ada remediasi nilai dilakukan untuk baris karantina.

## 12. Temuan Anomali

File `NUTRITION_ANOMALY_REGISTER.csv` memuat **169 baris**; ringkasan kategori: {'energi_vs_makronutrien': 16, 'profil_nutrien_identik': 4, 'profil_makro_identik_subset': 2, 'basis_volume_tanpa_density': 2, 'estimasi_proksi_uji': 25, 'stoikiometri_bukan_analisis_lab': 1, 'nilai_nol_perlu_dicek': 84, 'bdd_kosong': 1, 'bdd_100_belum_terbukti': 1, 'kolom_tidak_tersedia': 3, 'karantina_identitas_kondisi': 29, 'nilai_cocok_tkpi_kondisi_belum_terverifikasi': 1}.

Hal penting:
- Tidak ada nilai negatif atau gagal parse; tidak ada perubahan struktur/jumlah baris.
- 16 indikator selisih energi vs Atwater (ambang selisih >20 kkal atau >15%; terbesar BP0055 Daun salam 313 kkal vs 402 kkal estimasi, BP0059 Jinten 375 vs 448.7); hanya indikator, bukan bukti energi salah dan tidak diubah otomatis.
- Profil 18 nutrien identik persis: BP0034 Balungan sapi = BP0042 Kikil sapi (keduanya proksi/ambigu) dan BP0045 Nanas = BP0070 Nanas (duplikasi belum diputuskan); subset makro juga identik BP0056 Garam = BP0073 Air karena nilai nol proksi.
- Nilai nol yang perlu dipastikan (banyak nutrien mikro dan sebagian makro) tidak diubah; nol bisa berarti benar nol atau data tidak tersedia.
- 2 basis `100 ml` tanpa density (BP0032, BP0073); 1 stoikiometri garam; 45 BDD 100 belum terbukti; BP0012 BDD kosong; 3 kolom parameter tidak tersedia (air, abu, gula).

## 13. Kesesuaian Basis Berat dan Kondisi Bahan

- 47 baris sumber historis panganku memakai basis `100 g bagian dapat dimakan`; 23 baris proksi basis `100 g` estimasi uji; 2 baris proksi basis `100 ml (estimasi uji)`; 1 baris garam basis `100 g garam konsumsi (diasumsikan NaCl murni)`.
- 3 baris verified (BP0001, BP0002, BP0004) cocok dengan basis 100 g bagian dapat dimakan/Bdd entri TKPI; BDD 100 tetap dicatat sebagai belum tentu BDD terukur secara umum.
- 2 baris volume (BP0032 Santan dengan air, BP0073 Air): tidak ada density, tidak dikonversi, tidak diisi 1.0; tetap `ml` dan dicatat di `INGREDIENT_UNIT_DENSITY_AUDIT.csv` Stage 5B.3.2 serta anomaly register.
- Kondisi: 15 kondisi kandidat dari Stage 5B.3.2 (`segar`/`mentah`/`diolah`) berstatus kandidat belum diverifikasi; 27 kondisi tetap unknown; bahan ambigus tetap ambigu. Tidak ada kondisi baru yang dikarang.
- BDD tidak diubah; BDD kosong bukan 0; BDD 100 tidak otomatis dianggap terukur.

## 14. Bukti Integritas File Asli

- SHA256 `03_komposisi_gizi.csv` asli sebelum = sesudah = `bcb4f1580efa660d12efa53ba92d1d941f3612b042469144dcd980541dd14000`.
- Hash seluruh file `DatasetV2/`, `Dataset/`, Stage 5B.3.2, dan database development sebelum = sesudah: **True**.
- Snapshot `03_komposisi_gizi_snapshot.csv` byte-identik dengan file asli.
- `03_komposisi_gizi_remediated.csv`: 73 baris, 47 kolom, ID/urutan sama; kolom non-target (nilai gizi, basis, BDD, kode/nama sumber, catatan non-verifikasi) tidak berubah selain metadata status/sumber/catatan verifikasi yang tercatat di changelog.
- Tidak ada penulisan ke file sumber, dataset lain, database, schema, model, importer, API, engine, recommender, frontend, dependensi, atau konfigurasi.

## 15. Bukti Database Tidak Berubah

- Database development `~/.nutrivillage/nv_demo.db` SHA256 sebelum = sesudah = `de3147587c61250a1160780e903286f3a93d2d0a36c3a024e56b93e24b87447f` (MD5 tetap `b7317468cf7db8eec9ce378eace08bab`).
- Tidak ada importer/backfill dijalankan pada database development; semua output hanya file di folder `/home/amputra/Downloads/Project Nutrivillage AI/NEW/Dokument/REMEDIATION_5B33_NUTRITION_COMPOSITION`.

## 16. Keterbatasan Sumber

- Tidak ada akses jaringan/sumber eksternal; verifikasi hanya memakai salinan lokal `Dataset/TKPI.pdf` (24 halaman, Tabel Komposisi Pangan Indonesia 2017, Kemenkes RI), `DatasetV2/panganku.csv`, dan metadata lokal Stage 5B.3.2.
- TKPI PDF lokal hanya 24 halaman (bukan seluruh buku); hanya 3 entri yang cocok penuh dengan identitas/kondisi/basis dan seluruh nilai (AR001, AR006, AP006). BP0005 AP025 cocok numerik tetapi kondisi kandidat belum terverifikasi.
- Panganku.csv tidak terbukti independen dari TKPI; 44 record historis tetap unverified.
- 11 identitas ambigu, 27 kondisi unknown, BP0045/BP0070, density BP0032/BP0073, BDD BP0012/45 nilai 100, gula/air/abu tidak tersedia, dan seluruh nilai proksi/stoikiometri masih memerlukan verifikasi manusia/sumber primer.
- Tidak ada nilai yang diimputasi/dikarang; sel kosong tetap kosong/unknown.

## 17. Rekomendasi Tahap Berikutnya

1. Verifikasi manusia 11 identitas ambigu dan duplikasi Nanas BP0045/BP0070 sebelum remediasi lebih lanjut.
2. Lengkapi bukti kondisi/bagian bahan, density BP0032/BP0073, satuan BP0033, dan BDD (BP0012 dan 45 nilai 100).
3. Ganti 25 record proksi uji dan 1 stoikiometri hanya dengan sumber primer yang identitas, kondisi, basis, dan nilainya cocok; jangan pakai imputasi.
4. Bila akan menambah parameter gula/air/abu, definisikan data dictionary dan sumber gula total terlebih dahulu; jangan menambah kolom secara sepihak.
5. Jangan mengimpor/menimpa DatasetV2 atau DB pada tahap ini; tunggu persetujuan eksplisit untuk Stage 5B.3.4.

**Status akhir: LULUS DENGAN CATATAN** — seluruh 73 komposisi gizi dan seluruh nilai tersedia telah diaudit, 3 record terverifikasi terhadap TKPI lokal tanpa mengubah angka, tidak ada nilai dikarang/NULL diubah menjadi nol, bahan ambigu dikarantina, BP0045/BP0070 terpisah, struktur/relasi dan hash file asli serta database tidak berubah; sebagian besar nilai masih unverified/estimated/unknown dan memerlukan verifikasi manusia/sumber primer.

STOP setelah Stage 5B.3.3; jangan mulai Stage 5B.3.4 tanpa persetujuan eksplisit.
