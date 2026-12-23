# Laporan Remediasi Master Bahan Pangan — Stage 5B.3.2

Tanggal: 2026-12-19T16:43:03  
Sifat: perbaikan **master bahan** berdasarkan audit Stage 5B.3.1; tidak mengubah komposisi gizi, BDD, harga, resep, kuantitas, data lokal/musiman, alergen, database development, schema, engine, API, frontend, atau formula.  
Folder output: `Dokument/REMEDIATION_5B32_MASTER_INGREDIENT/`

## 1. Executive Summary

Remediasi dilakukan pada salinan master `02_master_bahan_pangan_remediated.csv` yang mempertahankan **73 ID, 73 record, urutan 16 kolom, dan seluruh nilai non-target**. Tidak ada penggabungan/penghapusan ID, tidak ada perubahan BDD/harga/gizi/resep, dan file asli tidak berubah.

Perubahan konservatif:
- **Nama tampilan:** BP0070 `Nanas` → `Nanas, segar` (memakai `nama_bahan_asli` yang sudah ada untuk membedakan tampilan dari BP0045; bukan identitas baru).
- **Nama latin:** **38 bahan** diberi nama latin kandidat dari `DatasetV2/panganku.csv` melalui kode `sumber_pangan` yang sudah ada; dipetakan sebagai `unverified`, bukan verified.
- **Kondisi bahan:** **15 bahan** bekas `belum_diketahui` diberi kondisi kandidat (`segar`/`mentah`/`diolah`) hanya dari `Tipe Bahan`/`Nama` pada `panganku.csv` yang terpetakan di 03; **27** tetap `belum_diketahui`. Semua berstatus kualitas `unverified`.
- **11 identitas ambigu:** semuanya memiliki keputusan terdokumentasi; **11** masih unresolved/sebagian (tidak ada yang dipaksakan `verified`/`jelas`), kecuali tidak ada yang di-resolve penuh tanpa verifikasi manusia.
- **Nanas:** BP0045 dan BP0070 memiliki bukti duplikasi kuat (jejak G0679 sama, kode ER070 sama, nama latin/BDD sama) tetapi tetap **tidak digabung**; usulan kanonik dan strategi FK ditunda.
- **Satuan/density:** BP0032 dan BP0073 tetap `ml` tanpa density (tidak ada kolom density di CSV; tidak diisi 1.0); BP0033 memiliki `satuan_dasar` kosong dan tidak ditebak.
- **BDD:** tidak diubah; audit 73 nilai dilakukan dari `03_komposisi_gizi.csv` (1 kosong BP0012, 45 bernilai 100 belum terbukti, 27 nilai lain belum terverifikasi).
- **Validasi:** jumlah 73 ID tetap, kolom sama, field non-target identik, hash seluruh file sumber dan database development identik sebelum/sesudah.

## 2. Audit 73 Master Bahan

- Snapshot awal disimpan di `02_master_bahan_pangan_snapshot.csv`; hasil remediasi di `02_master_bahan_pangan_remediated.csv`.
- Sebelum: 73 record, 73 ID unik, 16 kolom (`id_bahan`…`jejak_gizi_id_lama`).
- Status identitas awal: 62 `jelas`, 11 `ambigu`; status data awal: 73 `unverified`.
- Nama latin kosong 73/73; bagian bahan kosong 70/73; kondisi `belum_diketahui` 42/73; satuan dasar `ml` 2/73 (BP0032, BP0073) dan kosong 1/73 (BP0033).
- Nama tampilan duplikat Nanas BP0045/BP0070; 28 bahan tidak dipakai resep V2 tetapi tetap dipertahankan seluruhnya.
- Rincian audit identitas, kondisi, unit/density, BDD, sumber, dan keputusan tersedia pada file CSV output.

## 3. Hasil Penyelesaian 11 Identitas Ambigu

File `INGREDIENT_IDENTITY_DECISIONS.csv` dan `INGREDIENT_AMBIGUITY_REGISTER.csv`.

| ID | Nama | Status keputusan | Kandidat/ringkasan | Status kualitas |
|---|---|---|---|---|
| BP0030 | Kecap | unresolved | Kecap (jenis manis/asin belum ditentukan) | unverified |
| BP0034 | Balungan sapi | unresolved | Balungan sapi (istilah bagian sapi belum terdefinisi) | unverified |
| BP0037 | Jagung muda | sebagian_terklarifikasi_unresolved | Kandidat jagung muda / baby corn (Zea mays); kondisi mentah vs rebus belum diputuskan | unverified |
| BP0040 | Kelapa parut | unresolved | Kelapa parut (tingkat ketuaan/bagian belum ditentukan) | unverified |
| BP0042 | Kikil sapi | unresolved | Kikil sapi (bagian sapi belum terdefinisi) | unverified |
| BP0046 | Pisang kluthuk | unresolved | Pisang kluthuk mentah (kultivar lokal belum terkonfirmasi) | unverified |
| BP0050 | Asam jawa | unresolved | Asam jawa (bentuk buah/pasta/kering belum ditentukan) | unverified |
| BP0052 | Cabai | unresolved | Cabai generik (tumpang tindih dengan cabai merah/rawit/hijau) | unverified |
| BP0059 | Jinten | unresolved | Jinten/jintan (jenis belum ditentukan) | unverified |
| BP0062 | Merica | sebagian_terklarifikasi_unresolved | Kandidat merica kering (Piper nigrum); jenis putih/hitam dan bentuk biji/bubuk belum ditentukan | unverified |
| BP0066 | Beras untuk kuah menir | unresolved | Beras untuk kuah menir (peran, bukan jenis bahan) | unverified |

- Tidak ada bahan ambigu yang diubah menjadi `verified`/`reviewed`/`estimated` atau dipromosikan menjadi `jelas` tanpa bukti.
- BP0037 (Jagung muda) dan BP0062 (Merica) memiliki kandidat dari pemetaan `03`/`panganku.csv` (DR085/NR023) serta bukti TKPI.pdf untuk jagung mentah/rebus, tetapi kondisi/jenis/bentuk masih unresolved sehingga status tetap `ambigu`/`unverified`.
- BP0030 Kecap memiliki jejak legacy G1137 `Kecap (Soyabean sauce)` (TKPI Indonesia) tetapi jenis manis/asin belum terkonfirmasi.
- BP0066 Beras untuk kuah menir: TKPI.pdf memuat `Beras menir, mentah` dan `Beras giling, mentah`; tidak dipilih salah satu karena nama bahan menandai peran dan harga terkait proxy beras.
- Referensi eksternal tidak diakses/dianggap terverifikasi pada tahap ini; seluruh keputusan bertumpu pada sumber lokal yang dapat ditelusuri (`panganku.csv`, `Dataset/02_bahan_gizi.csv`, `Dataset/03_resep_komponen.csv`, `Dataset/TKPI.pdf`).

## 4. Investigasi Duplikasi Nanas

- **BP0045** (`B069`, nama asli `Nanas`, kondisi `belum_diketahui`, 13 baris resep V2) dan **BP0070** (`B094`, nama asli `Nanas, segar`, kondisi `segar`, 0 baris resep V2; legacy K023 Nanas Potong 50 g).
- Kedua ID berbagi jejak gizi lama **G0679** = `Nanas, segar (Pineapple, fresh)` (TKPI Indonesia), kode `03` **ER070**, nama sumber `Nanas, segar (Pineapple, fresh)`, nama latin kandidat `Ananas comosus`, BDD 53, dan profil gizi V2 yang sama.
- Perbedaan: kondisi BP0045 belum diketahui vs BP0070 segar; pemakaian resep berbeda (BP0045 di 13 resep V2; BP0070 hanya legacy); harga keduanya asumsi (`estimasi uji; nanas` vs `nanas segar`).
- **Keputusan:** `unresolved_duplikat_kuat`; dua ID **tidak digabung**, tidak ada perubahan foreign key/ID.
- **Jika kelak terbukti identik:** usulan kanonik sementara **BP0070 (Nanas, segar)** karena memiliki nama/kondisi lebih lengkap; strategi integrasi: verifikasi manusia → tentukan canonical → remap FK resep V2 dari BP0045 ke BP0070 (jika BP0070 dipilih) → jadikan ID lain alias/arsip; jangan lakukan pada tahap ini.
- Normalisasi tampilan BP0070 menjadi `Nanas, segar` (dari `nama_bahan_asli`) membedakan tampilan dari BP0045 tanpa menghapus ID/alias.

## 5. Normalisasi Nama dan Kategori

- Perubahan nama tampilan: hanya **BP0070** `Nanas` → `Nanas, segar`; `nama_bahan_asli` tetap dipertahankan dan menjadi sumber keputusan.
- Tidak ada perubahan `kelompok_bahan`, `subkelompok`, `id_bahan_lama`, atau kategori lain tanpa bukti.
- Nama latin diisi hanya untuk bahan dengan status identitas `jelas` dan kode `panganku.csv` yang tersedia (38 bahan); bahan ambigu (BP0037, BP0062) sengaja tidak diberi latin di CSV utama agar tidak memberi kesan terverifikasi. Nama latin diambil apa adanya dari `panganku.csv` (`Nama Latin`) dan dicatat `unverified`.
- Semua perubahan nama/latin memiliki entri di `INGREDIENT_CHANGELOG.csv` dan `INGREDIENT_SOURCE_TRACEABILITY.csv`.

## 6. Hasil Audit Kondisi dan Bagian Bahan

File `INGREDIENT_CONDITION_AUDIT.csv` (73 baris).
- 42 bahan semula `belum_diketahui` diperiksa satu per satu; **{'tetap': 31, 'diusulkan_kandidat': 15, 'tetap_unknown': 27}**.
- Perubahan kondisi kandidat dilakukan pada **15 bahan**: BP0003, BP0005, BP0028, BP0029, BP0031, BP0036, BP0038, BP0039, BP0047, BP0049, BP0053, BP0058, BP0060, BP0063, BP0072. Sumber: `panganku.csv` melalui `kode_sumber_pangan` 03 (`Tipe Bahan`/`Nama`); status kualitas tetap `unverified`, perlu verifikasi manusia.
- **27 bahan** tetap `belum_diketahui` karena tidak memiliki pemetaan/sumber kondisi yang memadai: BP0030, BP0032, BP0033, BP0034, BP0035, BP0037, BP0040, BP0041, BP0042, BP0043, BP0044, BP0045, BP0048, BP0050, BP0051, BP0052, BP0054, BP0055, BP0056, BP0057, BP0059, BP0061, BP0062, BP0064, BP0065, BP0066, BP0073.
- **Bagian bahan:** 70/73 tetap kosong; hanya 3 nilai lama (`daging` BP0009/BP0010, `bunga` BP0015) dipertahankan. Tidak ada sumber yang cukup untuk mengisi bagian bahan lain; tidak ada tebakan.
- Kondisi kandidat tidak mengubah `status_identitas`; bahan ambigu tetap `ambigu`.

## 7. Hasil Audit Satuan dan Density

File `INGREDIENT_UNIT_DENSITY_AUDIT.csv` (73 baris).
- **BP0032 Santan dengan air:** `satuan_dasar=ml` dipertahankan; bahan merupakan campuran santan+air; density tidak tersedia; tidak diisi 1.0; basis 03 `100 ml (estimasi uji)`; perlu pengukuran/sumber density.
- **BP0073 Air:** `satuan_dasar=ml` dipertahankan; density tidak diisi hanya karena air/cairan; tidak ada kolom density di CSV dan tidak ditambah; perlu keputusan sumber/pengukuran density.
- **BP0033 Minyak kelapa sawit:** `satuan_dasar` kosong pada sumber; tidak diisi tebakan; V2 03 memakai basis 100 g kandidat; perlu konfirmasi satuan.
- Bahan lain bersatuan `g` (70/73) tidak memerlukan density untuk satuan dasar; tidak ada konversi kuantitas resep yang dilakukan pada tahap ini.

## 8. Hasil Audit BDD

File `INGREDIENT_BDD_AUDIT.csv` (73 baris join ke `03_komposisi_gizi.csv`; file asli 03 tidak diubah).
- Master `02` tidak memiliki kolom BDD; nilai BDD berada di `03_komposisi_gizi.csv`; tidak ada kolom baru ditambahkan ke CSV master (usulan perubahan skema terpisah bila diperlukan).
- Sebelum = sesudah untuk semua 73: **distribusi {'angka_100_belum_terbukti_terukur': 45, 'angka_belum_terverifikasi': 27, 'kosong_tidak_tersedia': 1}**.
- BP0012 Ikan teri: BDD kosong (bukan 0; jangan diisi 100 tanpa bukti).
- 45 bahan BDD 100: belum terbukti hasil pengukuran; 27 nilai lain berasal dari kelas sumber `kandidat_langsung_belum_diverifikasi`/estimasi/stoikiometri dan belum diverifikasi per bahan.
- Tidak ada nilai BDD yang diubah/dikarang pada tahap ini.

## 9. Status Kualitas dan Provenance

- Seluruh 73 baris master tetap `status_data=unverified`; tidak ada promosi ke `verified`/`reviewed`/`estimated`/`not_available`.
- `status_identitas`: 62 `jelas` dan 11 `ambigu` dipertahankan; tidak ada yang dipaksa menjadi `jelas`.
- Setiap perubahan field memiliki sumber, referensi, alasan, dan status kualitas di `INGREDIENT_CHANGELOG.csv`; provenance per bahan ada di `INGREDIENT_SOURCE_TRACEABILITY.csv`.
- `catatan_kualitas` lama dipertahankan; catatan remediasi ditambahkan hanya untuk baris yang berubah/keputusan identitas (lihat changelog).
- Sumber yang dipakai hanya sumber lokal yang dapat ditelusuri: `02_master_bahan_pangan.csv` (nama_bahan_asli), `DatasetV2/panganku.csv` (kode/Nama/Nama Latin/Tipe Bahan), `03_komposisi_gizi.csv` (kode_sumber_pangan/status), `Dataset/02_bahan_gizi.csv` (jejak lama), `Dataset/03_resep_komponen.csv` (konteks legacy), `Dataset/TKPI.pdf` (entri teks terbatas). Tidak ada URL/DOI/nama ilmiah yang dikarang.
- Tidak ada klaim bahwa pemetaan `panganku.csv` telah diverifikasi; semua kandidat berstatus `unverified` dan perlu verifikasi manusia.

## 10. Daftar Identitas yang Masih Unresolved

Semua 11 identitas ambigu masih memerlukan verifikasi manusia; **tidak ada yang di-resolve penuh**:
- BP0030 Kecap — unresolved
- BP0034 Balungan sapi — unresolved
- BP0037 Jagung muda — sebagian terklarifikasi (kandidat baby corn/Zea mays), kondisi unresolved
- BP0040 Kelapa parut — unresolved
- BP0042 Kikil sapi — unresolved
- BP0046 Pisang kluthuk — unresolved
- BP0050 Asam jawa — unresolved
- BP0052 Cabai — unresolved
- BP0059 Jinten — unresolved
- BP0062 Merica — sebagian terklarifikasi (kandidat Piper nigrum/merica kering), jenis/bentuk unresolved
- BP0066 Beras untuk kuah menir — unresolved
- Duplikasi Nanas BP0045/BP0070 — unresolved duplikat kuat; tidak digabung.
- Tambahan: 27 kondisi bahan tetap `belum_diketahui`; 70 bagian bahan kosong; density BP0032/BP0073 tidak tersedia; satuan BP0033 kosong; 35 bahan belum memiliki nama latin terisi (termasuk 2 bahan ambigu yang sengaja tidak diberi latin).

## 11. Perubahan Sebelum dan Sesudah

- Snapshot: `02_master_bahan_pangan_snapshot.csv`; hasil: `02_master_bahan_pangan_remediated.csv`.
- Ringkasan perubahan per kolom: **{'catatan_kualitas': 55, 'kondisi_bahan': 15, 'nama_bahan': 1, 'nama_latin': 38}**.
- Jumlah baris berubah: **55/73**; total entri changelog: **109** (termasuk pembaruan `catatan_kualitas` provenance).
- Perubahan yang dilakukan hanya pada kolom metadata yang diizinkan: `nama_bahan` (1), `nama_latin` (38), `kondisi_bahan` (15), dan `catatan_kualitas` (provenance/keputusan). Kolom lain (id_bahan, id_bahan_lama, nama_bahan_asli, kelompok_bahan, subkelompok, bagian_bahan, satuan_dasar, status_identitas, status_data, sumber_data, kandidat_duplikasi_dengan, jejak_gizi_id_lama) identik untuk seluruh 73 baris.
- Rincian setiap perubahan ada di `INGREDIENT_CHANGELOG.csv`.

## 12. Hasil Validasi Struktur

- Jumlah bahan sebelum/sesudah: **73 / 73**.
- Kolom sama dengan DatasetV2: **True**; ID unik dan urutan sama: **True / True**.
- Tidak ada ID hilang/terhapus/digabung otomatis; 28 bahan tidak dipakai resep tetap ada.
- Field non-target tidak berubah: **True**.
- Semua referensi sumber perubahan dapat ditelusuri di changelog/traceability; tidak ada sumber fiktif.
- Kondisi kandidat tidak bertentangan dengan status identitas (ambiguous tetap unknown/tidak dipromosikan); satuan/density konsisten (tidak mengisi density); BDD tidak diisi tanpa bukti (tidak diubah).
- Tidak ada perubahan komposisi gizi (03), harga (05), resep/kuantitas (04), lokal/musiman (06), atau alergen (07).

## 13. Bukti File Asli Tidak Berubah

- File master asli `DatasetV2/NutriVillage_AI_Dataset_FINAL_UJI/02_master_bahan_pangan.csv` SHA256 sebelum = sesudah = `bbb9e8258348773ecebc2ae209444b2a4e668c41467973650d150237f5d5d102`.
- Seluruh file di `Dataset/`, `DatasetV2/`, dan database development `~/.nutrivillage/nv_demo.db` memiliki hash identik sebelum/sesudah: **True**.
- Database development SHA256: `de3147587c61250a1160780e903286f3a93d2d0a36c3a024e56b93e24b87447f`.
- Tidak ada penulisan ke file asli, database, schema, model, engine, API, frontend, dependensi, atau konfigurasi; semua output hanya di folder `/home/amputra/Downloads/Project Nutrivillage AI/NEW/Dokument/REMEDIATION_5B32_MASTER_INGREDIENT`.

Tabel hash sumber (sebelum = sesudah):

| File | SHA256 sebelum | SHA256 sesudah | Status |
|---|---|---|---|
| `Dataset/01_menu_komponen.csv` | `6ef8ba7942b250ae920d3bd172c87b876de68a818ad882254f30876e8f383b99` | `6ef8ba7942b250ae920d3bd172c87b876de68a818ad882254f30876e8f383b99` | sama |
| `Dataset/02_bahan_gizi.csv` | `e77cff0b2ee010bf398ad0e0f0cf1fd71269bb6e2995c907999763e4a304902b` | `e77cff0b2ee010bf398ad0e0f0cf1fd71269bb6e2995c907999763e4a304902b` | sama |
| `Dataset/03_resep_komponen.csv` | `1753ce6e592b7c839899b003d3e20a6afaf2aca6cb6611909b57bdb8b0009e25` | `1753ce6e592b7c839899b003d3e20a6afaf2aca6cb6611909b57bdb8b0009e25` | sama |
| `Dataset/04_harga_pangan.csv` | `160b29d9f50855517edc944732b2ff059c2ca896a6e785e60ef4710d548e5d6a` | `160b29d9f50855517edc944732b2ff059c2ca896a6e785e60ef4710d548e5d6a` | sama |
| `Dataset/04_harga_pangan_diperbarui_2026-12-10.csv` | `14b786b3c0cfeaa637b8f0e21aeac213e0e900e7d6998765150bd7e3f97a4533` | `14b786b3c0cfeaa637b8f0e21aeac213e0e900e7d6998765150bd7e3f97a4533` | sama |
| `Dataset/05_akg.csv` | `73e505ebe096c93a94e3a06d7fef21aa95022cb612e40a1cf845f10dc1ef0751` | `73e505ebe096c93a94e3a06d7fef21aa95022cb612e40a1cf845f10dc1ef0751` | sama |
| `Dataset/06_musim_pangan.csv` | `965b95baa5f4aa65da83309002cdaf53820a138b7aa8c28956625515407e835a` | `965b95baa5f4aa65da83309002cdaf53820a138b7aa8c28956625515407e835a` | sama |
| `Dataset/07_alergen_bahan.csv` | `0aed4099b182d992609bc23db9297d171d7a61d4a0a5c242aaa518981c835e23` | `0aed4099b182d992609bc23db9297d171d7a61d4a0a5c242aaa518981c835e23` | sama |
| `Dataset/08_template_paket.csv` | `608ec7252e8e31692a2d19efc802013816733477481357a9b56a496740963c0d` | `608ec7252e8e31692a2d19efc802013816733477481357a9b56a496740963c0d` | sama |
| `Dataset/09_kategori_map.csv` | `05181364ad159e16f6ce96b60f5acfefbb4c2bce0e8e281013d8fbae464c97c2` | `05181364ad159e16f6ce96b60f5acfefbb4c2bce0e8e281013d8fbae464c97c2` | sama |
| `Dataset/10_antropometri_zscore.csv` | `96ae4bda4a02a11aa6f1606ac36c89a8c493f97a547d69b760fa671dfd1e4855` | `96ae4bda4a02a11aa6f1606ac36c89a8c493f97a547d69b760fa671dfd1e4855` | sama |
| `Dataset/11_template_survei_harga.csv` | `351d91b4a69722847a3b22a0cb2bcc170dc50c426b3bedace820cfc067a5b8ba` | `351d91b4a69722847a3b22a0cb2bcc170dc50c426b3bedace820cfc067a5b8ba` | sama |
| `Dataset/FASE_1A_NutriVillage.zip` | `db3b7a8fd0603b514e35f90db671cf68fda21eff7cbddc8ba70383c3613d42d5` | `db3b7a8fd0603b514e35f90db671cf68fda21eff7cbddc8ba70383c3613d42d5` | sama |
| `Dataset/TKPI.pdf` | `db0811be895c8c74a771f504d3438ad6e1e92e9a2017b81f6962d57665088923` | `db0811be895c8c74a771f504d3438ad6e1e92e9a2017b81f6962d57665088923` | sama |
| `Dataset/fase1a/FASE_1A_DATA_QUALITY_REPORT.md` | `0ba3647550a07177d4c6d235ba3007d4bfb45d1eb881163911daf6b1a37090aa` | `0ba3647550a07177d4c6d235ba3007d4bfb45d1eb881163911daf6b1a37090aa` | sama |
| `Dataset/fase1a/FASE_1A_REKONSTRUKSI_4_DATASET.md` | `46706cb7a7bd20b413ba02b064eba2ca0d305e4fb8d37750f3abf90328f4bd40` | `46706cb7a7bd20b413ba02b064eba2ca0d305e4fb8d37750f3abf90328f4bd40` | sama |
| `Dataset/fase1a/backup_original/01_menu_komponen.csv` | `6ef8ba7942b250ae920d3bd172c87b876de68a818ad882254f30876e8f383b99` | `6ef8ba7942b250ae920d3bd172c87b876de68a818ad882254f30876e8f383b99` | sama |
| `Dataset/fase1a/backup_original/02_bahan_gizi.csv` | `e77cff0b2ee010bf398ad0e0f0cf1fd71269bb6e2995c907999763e4a304902b` | `e77cff0b2ee010bf398ad0e0f0cf1fd71269bb6e2995c907999763e4a304902b` | sama |
| `Dataset/fase1a/backup_original/03_resep_komponen.csv` | `1753ce6e592b7c839899b003d3e20a6afaf2aca6cb6611909b57bdb8b0009e25` | `1753ce6e592b7c839899b003d3e20a6afaf2aca6cb6611909b57bdb8b0009e25` | sama |
| `Dataset/fase1a/backup_original/04_harga_pangan.csv` | `160b29d9f50855517edc944732b2ff059c2ca896a6e785e60ef4710d548e5d6a` | `160b29d9f50855517edc944732b2ff059c2ca896a6e785e60ef4710d548e5d6a` | sama |
| `Dataset/fase1a/backup_original/SHA256SUMS` | `be62e9be022bf3b1f3e7ac5c2c5f4e75a3c6bca11cc3a0d1752b10d98668daa9` | `be62e9be022bf3b1f3e7ac5c2c5f4e75a3c6bca11cc3a0d1752b10d98668daa9` | sama |
| `Dataset/fase1a/data/01_menu_komponen.csv` | `557d452e36d4870586b6713148481e9e7c9da5d1363dafada09b8eb8e8d41768` | `557d452e36d4870586b6713148481e9e7c9da5d1363dafada09b8eb8e8d41768` | sama |
| `Dataset/fase1a/data/02_bahan_gizi.csv` | `3381b0e4ce5f4bdd977e2a81c06814936a30ca069bb14b017d97ff3094dca9f8` | `3381b0e4ce5f4bdd977e2a81c06814936a30ca069bb14b017d97ff3094dca9f8` | sama |
| `Dataset/fase1a/data/03_resep_komponen.csv` | `0a629cade8fa8a6fe770330998c988acb1170946f0d6fbfda121f62a6117f458` | `0a629cade8fa8a6fe770330998c988acb1170946f0d6fbfda121f62a6117f458` | sama |
| `Dataset/fase1a/data/04_harga_pangan.csv` | `adb9fa86fb2feab4122dbf924a8eee8203366dc3553ef09dd9a5fde341124264` | `adb9fa86fb2feab4122dbf924a8eee8203366dc3553ef09dd9a5fde341124264` | sama |
| `Dataset/fase1a/scripts/hasil_validasi.txt` | `3dc37516f14ac407a76475e052c65064f73089e410b1fdb237fa782edfe89b09` | `3dc37516f14ac407a76475e052c65064f73089e410b1fdb237fa782edfe89b09` | sama |
| `Dataset/fase1a/scripts/rekonstruksi.py` | `5fb2508bf270af6bfbc8c727dd1585021063a9d6f84dd7b46b919acd59a743d2` | `5fb2508bf270af6bfbc8c727dd1585021063a9d6f84dd7b46b919acd59a743d2` | sama |
| `Dataset/fase1a/scripts/validasi.py` | `a081decfe573f92cd164174dcfe6c679f373bc5094fd43ae090d444e9f8ea3d2` | `a081decfe573f92cd164174dcfe6c679f373bc5094fd43ae090d444e9f8ea3d2` | sama |
| `Dataset/menu_nutrisi_v2.csv` | `f453d97d2e421e5cbcb3112f664a20ef7fbc6ed24a4fb1e0b9f39007715a8510` | `f453d97d2e421e5cbcb3112f664a20ef7fbc6ed24a4fb1e0b9f39007715a8510` | sama |
| `DatasetV2/NutriVillage_AI_Dataset_FINAL_UJI.zip` | `f21df842b59a0d7bb2bc99df35016e0bba94fb8bf60cec04656990ee557aa3b1` | `f21df842b59a0d7bb2bc99df35016e0bba94fb8bf60cec04656990ee557aa3b1` | sama |
| `DatasetV2/NutriVillage_AI_Dataset_FINAL_UJI/01_master_hidangan.csv` | `122845cbf5a0b763458550b1a8e16a55dd6b986aa501155a09facd6b96910e61` | `122845cbf5a0b763458550b1a8e16a55dd6b986aa501155a09facd6b96910e61` | sama |
| `DatasetV2/NutriVillage_AI_Dataset_FINAL_UJI/02_master_bahan_pangan.csv` | `bbb9e8258348773ecebc2ae209444b2a4e668c41467973650d150237f5d5d102` | `bbb9e8258348773ecebc2ae209444b2a4e668c41467973650d150237f5d5d102` | sama |
| `DatasetV2/NutriVillage_AI_Dataset_FINAL_UJI/03_komposisi_gizi.csv` | `bcb4f1580efa660d12efa53ba92d1d941f3612b042469144dcd980541dd14000` | `bcb4f1580efa660d12efa53ba92d1d941f3612b042469144dcd980541dd14000` | sama |
| `DatasetV2/NutriVillage_AI_Dataset_FINAL_UJI/04_resep_bahan.csv` | `978b9b78d3cfa533f3a85fdd20614d90622abe93f5dc66a5a09674e6b879fcdb` | `978b9b78d3cfa533f3a85fdd20614d90622abe93f5dc66a5a09674e6b879fcdb` | sama |
| `DatasetV2/NutriVillage_AI_Dataset_FINAL_UJI/05_harga_bahan.csv` | `d2288505277e8bcdc6394a17d6b28c3473b665a41627002d910983e47fd9a17f` | `d2288505277e8bcdc6394a17d6b28c3473b665a41627002d910983e47fd9a17f` | sama |
| `DatasetV2/NutriVillage_AI_Dataset_FINAL_UJI/06_ketersediaan_bahan_lokal.csv` | `f597473c296290b96470e75c5ba06277b8562b6c16ce49130aefa1bd3c651d75` | `f597473c296290b96470e75c5ba06277b8562b6c16ce49130aefa1bd3c651d75` | sama |
| `DatasetV2/NutriVillage_AI_Dataset_FINAL_UJI/07_alergen_bahan.csv` | `8fa9b8c60d30ed4c46fa7661f86840a83c92d5135f0934a14c949883db5c5f85` | `8fa9b8c60d30ed4c46fa7661f86840a83c92d5135f0934a14c949883db5c5f85` | sama |
| `DatasetV2/NutriVillage_AI_Dataset_FINAL_UJI/08_referensi_sumber_data.csv` | `10d16b2d8a82551a4378ac5645403a4535c8b050cfaa8f67a25be1960c6686e3` | `10d16b2d8a82551a4378ac5645403a4535c8b050cfaa8f67a25be1960c6686e3` | sama |
| `DatasetV2/NutriVillage_AI_Dataset_FINAL_UJI/09_nilai_gizi_hidangan_historis_uji.csv` | `9d515911818572bffa1725aa9034ac1f22530cb5007405d06af8a695339d29ba` | `9d515911818572bffa1725aa9034ac1f22530cb5007405d06af8a695339d29ba` | sama |
| `DatasetV2/NutriVillage_AI_Dataset_FINAL_UJI/10_estimasi_gizi_hidangan_uji.csv` | `1cb368ae1f2b8af3708f7882615192937469277f504b79b1ad6d5f095667e362` | `1cb368ae1f2b8af3708f7882615192937469277f504b79b1ad6d5f095667e362` | sama |
| `DatasetV2/NutriVillage_AI_Dataset_FINAL_UJI/11_estimasi_biaya_hidangan_uji.csv` | `ee79f15af1d86d35f0a69d121bdefc91b996d700948ad79295b8b7d123fd9c9a` | `ee79f15af1d86d35f0a69d121bdefc91b996d700948ad79295b8b7d123fd9c9a` | sama |
| `DatasetV2/NutriVillage_AI_Dataset_FINAL_UJI/12_MATRIKS_VERIFIKASI.csv` | `30011414aaeb4f45e4364e2b89511915afdb1e44bb4658c3936295e83bfe8d9f` | `30011414aaeb4f45e4364e2b89511915afdb1e44bb4658c3936295e83bfe8d9f` | sama |
| `DatasetV2/NutriVillage_AI_Dataset_FINAL_UJI/DAFTAR_DATA_BELUM_TERSEDIA.csv` | `629a70a4578612796bc520c7db27b7a9b0599007961506cb4793c21575a2767c` | `629a70a4578612796bc520c7db27b7a9b0599007961506cb4793c21575a2767c` | sama |
| `DatasetV2/panganku.csv` | `c66180fc31a67b6d020c863ecb65ead6394ae09a2f5787af5a7281631cc23362` | `c66180fc31a67b6d020c863ecb65ead6394ae09a2f5787af5a7281631cc23362` | sama |

## 14. Risiko dan Keterbatasan

- Semua 11 identitas ambigu belum terverifikasi manusia; kandidat dari `panganku.csv`/legacy/TKPI.pdf hanya bukti lokal kandidat, bukan verifikasi primer.
- Nama latin kandidat dapat mengandung ketidaktepatan/ejaan sumber `panganku.csv`; status tetap `unverified`.
- Kondisi kandidat (15 bahan) berasal dari `Tipe Bahan`/`Nama` pemetaan 03 yang belum diverifikasi; 27 kondisi tetap unknown.
- Density BP0032/BP0073 tidak tersedia dan kolom density tidak ada di CSV; konversi ml ke gram tetap tidak boleh dianggap fakta.
- BDD BP0012 kosong dan 45 BDD 100 belum terbukti; tidak diperbaiki karena tahap ini master bahan dan tidak mengubah 03/BDD.
- Duplikasi Nanas belum diputuskan; jangan gabung/remap FK sebelum verifikasi manusia.
- Sumber eksternal (USDA FDC/TKPI daring) tidak diakses pada tahap ini; hanya file lokal yang dirujuk.

## 15. Rekomendasi Tahap Berikutnya

1. Lakukan verifikasi manusia untuk 11 identitas ambigu dan duplikasi Nanas (termasuk keputusan kanonik BP0070 vs BP0045) sebelum remediasi komposisi gizi.
2. Kumpulkan bukti primer untuk kondisi/bagian bahan, density BP0032/BP0073, satuan BP0033, dan BDD (terutama BP0012 dan 45 nilai 100).
3. Lanjutkan **Stage 5B.3.3 — Nutrition Composition Remediation hanya setelah persetujuan eksplisit**, dengan memakai keputusan identitas yang sudah terverifikasi dan tidak mengubah nilai tanpa sumber primer.
4. Jangan mengimpor/menimpa dataset asli; file remediasi adalah kandidat terpisah sampai disetujui.

**Status akhir: LULUS DENGAN CATATAN** — seluruh 73 bahan diaudit, 11 identitas ambigu memiliki keputusan/unresolved terdokumentasi, duplikasi Nanas diinvestigasi tanpa penggabungan, kondisi/unit/BDD/provenance terdokumentasi, validasi struktur lulus, file asli dan database tidak berubah; verifikasi manusia dan sumber primer masih diperlukan.

STOP setelah Stage 5B.3.2; jangan mulai Stage 5B.3.3 tanpa persetujuan eksplisit.
