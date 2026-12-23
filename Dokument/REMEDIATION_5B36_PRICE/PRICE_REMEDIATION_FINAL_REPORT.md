# Laporan Akhir Stage 5B.3.6 — Price Discovery & Evidence-Based Price Remediation

Tanggal: 2026-12-19T18:29:39  
Folder output: `Dokument/REMEDIATION_5B36_PRICE/`  
Status: **LULUS DENGAN CATATAN**

## Ringkasan eksekutif
Semua **73 bahan** diperiksa; **22 harga diganti** dengan bukti baru (21 sumber resmi primer + 1 berita lokal sekunder), **51 harga lama dipertahankan** sebagai placeholder `UNVERIFIED` karena tidak ditemukan sumber yang memenuhi komoditas+satuan+wilayah+tanggal. Dari 22 perubahan: **9** `VERIFIED`, **13** `REVIEWED`; tidak ada `ESTIMATED`, `UNKNOWN`, atau `NOT_AVAILABLE` baru; tidak ada harga yang dikarang. Semua perubahan baru berada di **Kabupaten Madiun**.

## 1. Berapa dari 73 bahan yang memiliki harga terverifikasi?
**9 bahan `VERIFIED`** (8 dari S01 + 1 dari S04): BP0008, BP0011, BP0018, BP0019, BP0022, BP0036, BP0041, BP0049, BP0057.  
Selain itu **13 bahan `REVIEWED`** (sumber dan informasi dapat diperiksa dengan catatan kualitas/varian/kemasan/sumber sekunder): BP0001, BP0005, BP0009, BP0010, BP0013, BP0020, BP0021, BP0023, BP0033, BP0053, BP0056, BP0072, BP0073.  
Total ber-status VERIFIED/REVIEWED = **22**; **51** `UNVERIFIED`.

## 2. Berapa harga Kabupaten Madiun?
**22 bahan** berwilayah `Kabupaten Madiun` setelah remediasi (21 dari S01/S04/S05 + 1 BP0053 dari Tribun Pasar Pagotan). Tidak ada yang dipindahkan dari Kabupaten ke Kota atau sebaliknya.

## 3. Berapa harga Kota Madiun?
**1 bahan**: BP0066 (Beras untuk kuah menir, harga lama 16.050 dari halaman Kota Madiun PIHPS/panganindonesia) tetap berstatus `UNVERIFIED` dan `IDENTITY_UNRESOLVED`; tidak dipakai sebagai harga Kabupaten Madiun. Harga Kota Madiun lain (BP0001/8/9) sudah diganti harga Kabupaten resmi S01, bukan dipertahankan sebagai Kota Madiun.

## 4. Berapa harga proxy Jawa Timur?
**50 bahan** masih berwilayah `Jawa Timur (proxy)`/`Jawa Timur` — semuanya placeholder asumsi uji lama berstatus `UNVERIFIED`; tidak ada proxy provinsi yang diklaim sebagai Kabupaten Madiun. S03 (Siskaperbapo Jatim) dan sumber provinsi lain hanya pembanding.

## 5. Berapa harga proxy nasional?
**0 bahan** berwilayah proxy nasional. Kandidat nasional (MerahPutih: Ikan Mas Rp35.000/kg) tidak dipakai karena S04 sudah menyediakan harga Kabupaten Madiun Rp34.000/kg; tidak ada data nasional yang dilabeli lokal.

## 6. Berapa yang masih menggunakan sumber sekunder?
- Yang dipakai sebagai sumber harga final: **1 bahan** `REVIEWED` memakai berita lokal sekunder (BP0053 Cabai Hijau, Tribun Jatim 12 Des 2026), dan **1 bahan** `UNVERIFIED` masih memakai proxy sekunder lama (BP0066, PIHPS via panganindonesia).
- 51 bahan yang tidak berubah terdiri dari **50 placeholder asumsi internal** (bukan sumber) dan **1 proxy sekunder** (BP0066).
- Sumber sekunder yang sudah diverifikasi tetapi tidak dipakai antara lain S10–S13 (sumber lama, diganti S01), S15 MerahPutih, S16 Hemat.id, S17 Wengker, S18 Indotrading; S14 gagal diakses.

## 7. Berapa yang masih belum memiliki harga?
**51 bahan belum memiliki harga terverifikasi**; semua tetap memiliki nilai placeholder lama (tidak ada yang dikosongkan/diisi perkiraan baru). Rincian 51 bahan ada di `PRICE_SOURCE_GAP_REGISTER.csv`:
- BP0002 Beras jagung putih
- BP0003 Tepung gaplek
- BP0004 Bihun
- BP0006 Tempe kedelai murni
- BP0007 Tahu
- BP0012 Ikan teri
- BP0014 Taoge
- BP0015 Kembang turi / bunga turi
- BP0016 Bayam
- BP0017 Labu siam
- BP0024 Jahe
- BP0025 Kunyit
- BP0026 Lengkuas
- BP0027 Ketumbar
- BP0028 Kluwek
- BP0029 Petis udang pasta
- BP0030 Kecap
- BP0031 Gula aren
- BP0032 Santan dengan air
- BP0034 Balungan sapi
- BP0035 Belimbing wuluh
- BP0037 Jagung muda
- BP0038 Kacang panjang
- BP0039 Kangkung
- BP0040 Kelapa parut
- BP0042 Kikil sapi
- BP0043 Mentimun
- BP0044 Mie telur
- BP0045 Nanas
- BP0046 Pisang kluthuk
- BP0047 Selada
- BP0048 Tomat hijau
- BP0050 Asam jawa
- BP0051 Bawang daun
- BP0052 Cabai
- BP0054 Daun jeruk
- BP0055 Daun salam
- BP0058 Jeruk nipis
- BP0059 Jinten
- BP0060 Kemiri
- BP0061 Kencur
- BP0062 Merica
- BP0063 Seledri
- BP0064 Serai
- BP0065 Temu kunci
- BP0066 Beras untuk kuah menir
- BP0067 Pisang kepok
- BP0068 Jeruk manis
- BP0069 Semangka
- BP0070 Nanas
- BP0071 Susu sapi

## 8. Berapa harga lama yang dapat dipertahankan?
**51 bahan** mempertahankan nilai harga lama (50 asumsi uji + 1 BP0066 proxy beras), statusnya diperbaiki menjadi `UNVERIFIED` dan catatan diperbarui; tidak ada yang dipromosikan menjadi terverifikasi. Nilai lama tetap ada di snapshot dan changelog.

## 9. Berapa harga yang direkomendasikan untuk diganti?
**22 bahan** telah diganti dalam `05_harga_bahan_remediated.csv` dan seluruhnya tercatat di `PRICE_REMEDIATION_CHANGELOG.csv`; 51 bahan lainnya tidak diganti karena tidak ada bukti memadai. Rekomendasi: gunakan 9 VERIFIED dan 12 REVIEWED resmi (dengan catatan); 1 REVIEWED sekunder (BP0053) perlu monitoring; 51 UNVERIFIED perlu survei sebelum perhitungan final.

## 10. Apakah BP0073 sudah memiliki harga yang dapat dibuktikan?
**Ya.** Harga nol lama tidak terbukti sebagai bahan gratis; `INVALID_ZERO_PRICE`. Perbup Kabupaten Madiun Nomor 65 Tahun 2022 Lampiran I (status Berlaku di JDIH BPK, berlaku 1 Jan 2023) menetapkan tarif PDAM Rumah Tangga B Rp3.200/m3 untuk 0–10 m3; konversi eksak 1 m3 = 1.000 liter → **Rp3,20/liter**. Status `REVIEWED` (tarif resmi 2022, perlu konfirmasi tarif 2026; bukan harga pasar air kemasan). Sumber: S05/S06.

## 11. Bagaimana status dua harga per liter?
- **BP0032 Santan dengan air**: tetap **Rp20.000/liter** placeholder `UNVERIFIED`; tidak ada sumber pasar/resmi yang memadai; kandidat Hemat.id hanya santan kemasan ritel 65–200 ml (bukan pasar umum/Kabupaten Madiun); tidak dikonversi ke gram tanpa densitas.
- **BP0073 Air**: berubah dari **Rp0/liter** menjadi **Rp3,20/liter** (`REVIEWED`, tarif PDAM Kabupaten Madiun); tetap satuan liter, tidak ada konversi ke gram/densitas.
- Tidak ada asumsi 1 ml = 1 gram untuk keduanya.

## 12. Apakah terdapat komoditas yang identitasnya belum cocok?
**Ya.** `IDENTITY_UNRESOLVED`: BP0002 (Beras jagung putih ≠ Jagung Pipilan Kering), BP0012 (Ikan teri kering_mentah ≠ Ikan Asin Teri), BP0052 (Cabai generik), BP0066 (Beras untuk kuah menir ≠ Beras Medium), ditambah 11 ID ambigu S32 (BP0030, BP0034, BP0037, BP0040, BP0042, BP0046, BP0050, BP0052, BP0059, BP0062, BP0066) dan duplikasi Nanas BP0045/BP0070 yang tetap tidak dipaksakan. Kecocokan dengan catatan kualitas/varian: BP0001 (Beras Medium), BP0005 (Terigu protein sedang kemasan), BP0009 (ayam ras), BP0010 (sapi paha belakang), BP0013 (kondisi kacang tidak dirinci), BP0020 (cabai merah besar), BP0021 (rawit merah), BP0023 (bawang putih Sinco/Honan), BP0033 (minyak goreng curah/kg), BP0056 (garam halus), BP0072 (dua merek susu bubuk 400g), BP0073 (tarif PDAM), BP0053 (berita sekunder).

## 13. Apa saja sumber dan bukti yang masih kurang?
- Harga resmi pasar untuk **51 bahan** (terutama bumbu/rempah, sayur daun, buah, jeroan/balungan, bihun/mie, kecap/petis/santan, susu segar) belum ditemukan pada SISKAPERBAPO/FishInfo/Perbup maupun sumber resmi lain; rincian per bahan di `PRICE_SOURCE_GAP_REGISTER.csv`.
- Bukti kualitas/grade/kondisi untuk Beras, Terigu, Ayam, Sapi, Kacang Tanah, Bawang Putih, Minyak, Garam, Susu Bubuk, Cabai perlu klarifikasi master.
- Tarif PDAM 2026 (Perbup 65/2022 masih ditemukan; mungkin ada perubahan tarif) perlu dikonfirmasi.
- Harga pasar berfluktuasi cepat (cabai rawit 76.000 → 61.000; cabai merah besar 45.000 → 68.250; kubis 16.000 → 9.250); perlu tanggal survei dan monitoring.
- Sumber S14 Madiun Today gagal diakses langsung; S19 PIHPS dinamis hanya snippet/konteks; S12 YouTube hanya metadata.
- Master S32 ambigu/kondisi unknown, S33 29 bahan karantina gizi, S34/S35 resep tidak diubah dan tidak menjadi bagian remediasi ini.

## 14. Apakah seluruh file asli dan database tetap identik?
**Ya.** Hash seluruh file `DatasetV2/`, `Dataset/`, output Stage 5B.3.2/5B.3.3/5B.3.4/5B.3.5, review 5B.3.5.1, dan database development identik sebelum/sesudah: **True**. `05_harga_bahan.csv` SHA256 = `d2288505277e8bcdc6394a17d6b28c3473b665a41627002d910983e47fd9a17f`; snapshot byte-identik = True; master SHA256 = `bbb9e8258348773ecebc2ae209444b2a4e668c41467973650d150237f5d5d102`; DB SHA256 = `de3147587c61250a1160780e903286f3a93d2d0a36c3a024e56b93e24b87447f`, MD5 = `b7317468cf7db8eec9ce378eace08bab`. Tidak ada perubahan pada schema/ORM/migration, backend, API, recommender, frontend, formula biaya/SAW/Andil/GGL, dependensi, atau konfigurasi.

## Contoh konkret berhasil
- **BP0008 Telur Ayam Ras**: S01 SISKAPERBAPO Kabupaten Madiun 2026-12-19 `Telur Ayam Ras / kg` Rp27.250 (sebelumnya Rp26.000 Kota Madiun/PIHPS sekunder) → `VERIFIED`.
- **BP0022 Bawang Merah**: S01 Kabupaten Madiun Rp30.000/kg (sebelumnya Rp30.035 Jatim via Katadata) → `VERIFIED`.
- **BP0018 Kubis**: S01 Kabupaten Madiun `KOL/KUBIS` Rp9.250/kg (sebelumnya Rp16.000 video Pasar Pagotan 13 Des) → `VERIFIED`; selisih waktu/pasar dicatat.
- **BP0072 Susu Bubuk**: S01 `Susu Bubuk Bendera 400 gr/dos Rp48.500` dan `Indomilk 400 gr/dos Rp44.000`; (48.500/0,4 + 44.000/0,4)/2 = Rp115.625/kg; status `REVIEWED` karena dua merek kemasan.
- **BP0073 Air**: Perbup Madiun 65/2022 Lampiran I `Rumah Tangga B Rp3.200/m3 (0–10 m3)`; 3.200/1.000 = Rp3,20/liter; status `REVIEWED`, harga nol lama `INVALID_ZERO_PRICE`.
- **BP0011 Ikan Mas**: FishInfo Jatim Dinas Kelautan dan Perikanan Jatim, periode 13–19 Des 2026, Kabupaten Madiun `Ikan Mas` Rp34.000/kg (sebelumnya asumsi 45.000) → `VERIFIED`.
- **BP0053 Cabai Hijau**: Tribun Jatim 12 Des 2026 Pasar Pagotan, Kabupaten Madiun `cabai hijau Rp37.000/kg` (sebelumnya asumsi 40.000) → `REVIEWED` (sumber sekunder lokal, satu pedagang).

## Contoh konkret gagal/tidak diterapkan
- **BP0002 Beras Jagung Putih**: S01 hanya `Jagung Pipilan Kering Rp7.125/kg` — berbeda dari beras jagung; `IDENTITY_UNRESOLVED`, asumsi 10.000 dipertahankan UNVERIFIED.
- **BP0012 Ikan Teri**: S01 `Ikan Asin Teri Rp80.000/kg` (asin) ≠ master ikan teri kering_mentah; `IDENTITY_UNRESOLVED`, asumsi 90.000 dipertahankan.
- **BP0006 Tempe**: Koran Jakarta 10 Des 2026 menyebut Rp5.500 per bungkus (berat tidak diketahui) → tidak bisa dinormalisasi ke kg; asumsi 18.000 tetap `UNVERIFIED`.
- **BP0007 Tahu**: tidak ditemukan harga per kg Kabupaten Madiun yang dapat diverifikasi; asumsi 14.000 tetap `UNVERIFIED`.
- **BP0032 Santan dengan air**: kandidat Hemat.id hanya santan kemasan ritel kecil 65–200 ml (bukan pasar tradisional); harga 20.000/liter tetap placeholder `UNVERIFIED`, tanpa konversi density.
- **BP0031 Gula Aren**: kandidat Wengker (UMKM Dolopo, 2023) Rp32.000/kg ambigu dan Indotrading (marketplace, 2026) Rp50.000/kg; tidak konsisten; asumsi 35.000 tetap `UNVERIFIED`.

## Daftar file output
1. `PRICE_SOURCE_DISCOVERY.csv`
2. `PRICE_SOURCE_VERIFICATION.csv`
3. `PRICE_COMMODITY_MATCHING_AUDIT.csv`
4. `PRICE_UNIT_NORMALIZATION.csv`
5. `PRICE_73_INGREDIENT_REMEDIATION.csv`
6. `PRICE_SOURCE_GAP_REGISTER.csv`
7. `PRICE_ANOMALY_AUDIT.csv`
8. `PRICE_REMEDIATION_CHANGELOG.csv`
9. `PRICE_SOURCE_BIBLIOGRAPHY.md`
10. `PRICE_SOURCE_BIBLIOGRAPHY.csv`
11. `PRICE_DATASET_SNAPSHOT.csv`
12. `PRICE_REMEDIATION_VALIDATION.md`
13. `PRICE_REMEDIATION_FINAL_REPORT.md`
14. (tambahan) `05_harga_bahan_remediated.csv`

**STOP — Stage 5B.3.6 selesai. Tidak memulai Stage 5B.3.7 dan tidak mengintegrasikan data ke database.**
