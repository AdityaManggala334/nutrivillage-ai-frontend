# Laporan Validasi Remediasi Komposisi Gizi — Stage 5B.3.3

Tanggal: 2026-12-19T16:52:50  
Folder output: `Dokument/REMEDIATION_5B33_NUTRITION_COMPOSITION/`

## 1. Metode dan Baseline

- Sumber utama: `DatasetV2/NutriVillage_AI_Dataset_FINAL_UJI/03_komposisi_gizi.csv` (73 baris, 47 kolom), diverifikasi hash sebelum/sesudah = `bcb4f1580efa660d12efa53ba92d1d941f3612b042469144dcd980541dd14000`.
- Sumber identitas/kondisi: `Dokument/REMEDIATION_5B32_MASTER_INGREDIENT/02_master_bahan_pangan_remediated.csv`, `INGREDIENT_IDENTITY_DECISIONS.csv`, `INGREDIENT_CONDITION_AUDIT.csv`.
- Snapshot awal: `03_komposisi_gizi_snapshot.csv` (copy byte-identik file asli; SHA256 `bcb4f1580efa660d12efa53ba92d1d941f3612b042469144dcd980541dd14000`).
- Seluruh 73 baris dan 73 ID unik diperiksa; 19 parameter per baris (18 nutrien tersedia + BDD) = **1387 record nilai**.
- Kolom `air_g`, `abu_g`, `gula_g` tidak tersedia dalam struktur 03 V2; tidak ditambahkan dan dicatat sebagai ketiadaan data.
- Sumber eksternal tidak diakses melalui jaringan; pemeriksaan sumber memakai file lokal yang dapat ditelusuri (`Dataset/TKPI.pdf` 24 halaman, `DatasetV2/panganku.csv`, dan metadata `03_komposisi_gizi.csv`).

## 2. Hasil Verifikasi terhadap Sumber Primer Lokal

File `Dataset/TKPI.pdf` adalah salinan lokal Tabel Komposisi Pangan Indonesia 2017 (Kemenkes RI) yang benar-benar dibaca dengan `pdftotext`. Diperiksa kecocokan kode entri, nama, kondisi, basis 100 g BDD, dan seluruh nilai yang tersedia. Hanya **3 record / 56 nilai** yang memenuhi syarat untuk ditandai `verified`; nilai angka tidak diubah karena sudah sama dengan sumber:

| ID | Bahan | Kode | Hal. PDF | Entri TKPI | Sumber tabel | Basis | Hasil |
|---|---|---|---:|---|---|---|---|
| BP0001 | Beras giling | AR001 | 16 | Beras giling, mentah | KZGMI-2001 | 100 g BDD | semua nilai tersedia cocok |
| BP0002 | Beras jagung putih | AR006 | 16 | Beras jagung putih, kering, mentah | KZGMI-2001 | 100 g BDD | semua nilai tersedia cocok |
| BP0004 | Bihun | AP006 | 17 | Bihun, mentah | DABM-1964 | 100 g BDD | semua nilai tersedia cocok |

- BP0001, BP0002, BP0004: kondisi master sesuai entri TKPI, basis 100 g bagian dapat dimakan, BDD 100, nilai tersedia cocok.
- **BP0005 Tepung terigu** nilai numerik juga tampak cocok dengan entri AP025 (hlm. PDF 18), tetapi kondisi master `diolah` berasal dari kandidat Stage 5B.3.2 dan belum diverifikasi manusia; status tetap `unverified` dan dicatat sebagai anomali/verifikasi tertunda.
- Entri TKPI untuk 70 bahan lainnya tidak tersedia dalam salinan 24 halaman lokal ini, atau identitas/kondisinya tidak cocok/belum jelas; tidak ada klaim verified untuk bahan tersebut.

## 3. Distribusi Status Sebelum dan Sesudah

### Status record (73 bahan)
- Sebelum (kanonik): `{'unverified': 47, 'estimated': 26}`
- Sesudah (kanonik): `{'verified': 3, 'unverified': 44, 'estimated': 26}`

### Status nilai (73 × 19 = 1387)
- Sebelum: `{'unverified': 843, 'unknown': 413, 'estimated': 131}`
- Sesudah: `{'verified': 56, 'unknown': 413, 'unverified': 787, 'estimated': 131}`
- Nilai `verified`: 56 (3 record: BP0001, BP0002, BP0004).
- Nilai `estimated`: 131 (25 baris proksi + 1 baris stoikiometri; nilai kosong pada baris tersebut tetap unknown).
- Nilai `unverified`: 787 (sumber historis panganku yang belum diverifikasi).
- Nilai `unknown`: 413 (sel kosong pada sumber; bukan nol).
- Nilai `reviewed`: 0; `not_available`: 0 (tidak menandai sel kosong sebagai not_available tanpa pernyataan eksplisit).

## 4. Daftar Nilai yang Berhasil Diverifikasi

Hanya 3 record (BP0001, BP0002, BP0004) yang nilai tersedianya diverifikasi terhadap `Dataset/TKPI.pdf` lokal; rincian per nilai ada di `NUTRITION_VALUE_AUDIT.csv` dan `NUTRITION_SOURCE_TRACEABILITY.csv` dengan `status_nilai_kanonik_sesudah=verified`. Nilai kosong tetap `unknown`.

## 5. Daftar Nilai yang Berubah

- **Perubahan nilai numerik gizi: 0** (tidak ada nilai yang dikarang/diganti; semua nilai sebelum=sesudah).
- Perubahan metadata pada `03_komposisi_gizi_remediated.csv` hanya:
  - pemetaan status record/sumber ke kosakata kanonik pada seluruh 73 baris;
  - penambahan referensi TKPI 2017 lokal pada `sumber_nilai` dan catatan verifikasi untuk 3 baris terverifikasi;
  - seluruh perubahan tercatat di `NUTRITION_CHANGELOG.csv` (152 entri), termasuk alasan, sumber, referensi, dan status kualitas.
- `NULL`/sel kosong tidak diubah menjadi nol; nilai nol tidak diubah menjadi NULL.

## 6. Daftar Nilai yang Tetap Unverified / Estimated / Unknown

- **Unverified:** 44 record sumber historis panganku (tidak termasuk 3 verified) → nilai non-kosong `unverified`, sel kosong `unknown`.
- **Estimated:** 25 record proksi uji + 1 record stoikiometri NaCl; nilai non-kosong `estimated`, sel kosong `unknown`; metode terdokumentasi hanya sebagai proksi/stoikiometri, bukan analisis lab.
- **Unknown:** 413 nilai sel kosong pada 03; tidak diisi nol dan tidak diimputasi.
- **Reviewed/not_available:** tidak ada; tidak dibuat tanpa bukti.
- Nilai BDD: 1 kosong (BP0012, `unknown`), 45 bernilai 100 belum terbukti terukur, 27 nilai lain belum terverifikasi per bahan (lihat juga `INGREDIENT_BDD_AUDIT.csv` Stage 5B.3.2).

## 7. Karantina dan Kesesuaian Identitas/Kondisi

- 11 identitas ambigu Stage 5B.3.2 masuk karantina: BP0030, BP0034, BP0037, BP0040, BP0042, BP0046, BP0050, BP0052, BP0059, BP0062, BP0066.
- BP0045 dan BP0070 (duplikasi Nanas) tetap dua ID terpisah; komposisi gizi keduanya berasal dari kode ER070 dan nilainya identik di 03, tetapi tidak digabung dan tidak dianggap identik tanpa bukti.
- Karantina juga mencakup bahan dengan kondisi `belum_diketahui` pada master 5B.3.2 (total 29 baris di `NUTRITION_QUARANTINE_REGISTER.csv`), termasuk bahan ambigu dan kondisi yang belum dapat dicocokkan.
- `NUTRITION_IDENTITY_CONDITION_MATCH.csv` mencatat kesesuaian nama/identitas/kondisi/basis untuk seluruh 73 baris: 3 `verified`, sisanya `unverified/estimated/quarantine`.

## 8. Ringkasan Anomali

File `NUTRITION_ANOMALY_REGISTER.csv` berisi **169 baris**:
- 16 indikator selisih energi vs Atwater (hanya indikator, bukan dasar mengubah energi).
- 4 temuan profil nutrien identik (termasuk BP0034/BP0042 dan BP0045/BP0070).
- 25 record proksi uji; 1 record stoikiometri.
- 84 nilai nol yang perlu dipastikan; tidak diubah otomatis.
- 29 temuan karantina; 2 temuan basis 100 ml tanpa density.
- 3 kolom parameter tidak tersedia (air_g, abu_g, gula_g).
- Tidak ada nilai negatif/parse invalid; tidak ada penambahan/pengurangan baris.

## 9. Basis Berat dan Kondisi

- Basis utama 47 baris: `100 g bagian dapat dimakan`; 25 baris proksi basis `100 g` atau `100 ml` estimasi uji; 1 baris garam basis 100 g garam konsumsi diasumsikan NaCl murni.
- 2 baris basis `100 ml (estimasi uji)` (BP0032 Santan dengan air, BP0073 Air) tidak memiliki density; tidak dikonversi ke gram, tidak diisi density 1.0.
- BDD tidak diubah pada tahap ini; nilai BDD merupakan lingkup audit Stage 5B.3.2. BDD kosong BP0012 bukan nol; BDD 100 tidak otomatis terukur.
- Kondisi bahan mengikuti master hasil Stage 5B.3.2; 15 kondisi kandidat berasal pemetaan kandidat (unverified), 27 tetap unknown; tidak ada kondisi baru yang dikarang.

## 10. Integritas File Asli dan Database

- SHA256 file asli `03_komposisi_gizi.csv` sebelum = sesudah = `bcb4f1580efa660d12efa53ba92d1d941f3612b042469144dcd980541dd14000`.
- Seluruh file `DatasetV2/`, `Dataset/`, output Stage 5B.3.2, dan database development memiliki hash identik sebelum/sesudah: **True**.
- Database development `~/.nutrivillage/nv_demo.db` SHA256 = `de3147587c61250a1160780e903286f3a93d2d0a36c3a024e56b93e24b87447f`; tidak berubah.
- Output hanya ditulis ke folder `/home/amputra/Downloads/Project Nutrivillage AI/NEW/Dokument/REMEDIATION_5B33_NUTRITION_COMPOSITION`; tidak ada perubahan importer, schema, model, engine, API, frontend, formula SAW/Andil/GGL/biaya, atau dataset asli.

## 11. Keterbatasan dan Rekomendasi

- Tidak ada sumber eksternal online yang diakses; verifikasi hanya terhadap salinan lokal TKPI 2017 (24 halaman) dan sumber lokal lain.
- Panganku.csv tidak dibuktikan independen dari TKPI; nilai historis tetap unverified kecuali 3 entri yang dicocokkan ke TKPI lokal.
- 11 identitas ambigu, BP0045/BP0070, 27 kondisi unknown, density BP0032/BP0073, BDD BP0012/45 nilai 100, dan nilai proksi uji masih memerlukan verifikasi manusia/sumber primer.
- Jangan mengimpor file remediasi ke DB sampai verifikasi dan persetujuan Stage berikutnya.
