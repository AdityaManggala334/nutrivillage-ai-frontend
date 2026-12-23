# Laporan Akhir Stage 5B.3.7 — Local Commodity & Regional Availability Discovery

Tanggal: 2026-12-19T19:09:18  
Folder output: `Dokument/REMEDIATION_5B37_LOCAL_COMMODITY/`  
Status: **LULUS DENGAN CATATAN**

## Ringkasan
Seluruh **73 bahan master** diaudit; **10 observasi produksi lama** diperiksa ulang terhadap **Kabupaten Madiun Dalam Angka 2026**; sumber produksi, pasar, dan musim dipisahkan. Hasil: **30 bahan** memiliki bukti produksi Kabupaten Madiun (EXACT/STRONG_WITH_CAVEAT), **21 bahan** memiliki bukti pasar Kabupaten Madiun, **14 bahan** memiliki keduanya, dan **1 bahan** (BP0001) memiliki indikasi musiman terbatas. **35 bahan** belum memiliki bukti lokal langsung (28 EVIDENCE_INSUFFICIENT + 7 IDENTITY_UNRESOLVED). Tidak ada data yang diubah pada dataset sumber atau database.

## 1. Berapa dari 73 bahan yang memiliki bukti produksi Kabupaten Madiun?
**30 bahan** memiliki bukti produksi lokal (status EXACT_MATCH atau STRONG_MATCH_WITH_CAVEAT pada bukti produksi). Daftar utama:
- Produksi EXACT/kuat dengan verifikasi: BP0013 Kacang tanah (475,21 ton 2024), BP0018 Kubis (80 kuintal 2025*), BP0019 Tomat (392 kuintal 2025*), BP0022 Bawang merah (12.704 kuintal 2025*), BP0024 Jahe (218.428 kg 2025*), BP0025 Kunyit (3.027.935 kg 2025*), BP0026 Lengkuas (202.428 kg 2025*), BP0036 Buncis (267 kuintal 2025*), BP0039 Kangkung (28,7 kuintal 2025*), BP0041 Kentang (313 kuintal 2025*), BP0049 Wortel (305 kuintal 2025*), BP0051 Bawang daun (1.253 kuintal 2025*), BP0061 Kencur (98.956 kg 2025*), BP0069 Semangka (350 kuintal 2025*, T5.1.4), BP0045/BP0070 Nanas (4 kuintal 2025*, duplikasi), BP0001 Beras/padi (BPS 437.458 ton GKG 2024; 474.087–480.264 ton 2025), BP0008 Telur ayam (1.112.233 butir 2024), BP0009 Ayam daging (189.120 kg 2024), BP0010 Sapi potong daging (1.680.423,95 kg 2024), BP0016 Bayam (135 kuintal 2023; 2024–2025 "-"), BP0020/Cabai besar (701 kuintal 2025*), BP0021/Cabai rawit (1.959 kuintal 2025*), BP0023 Bawang putih (85 kuintal 2024; 2025 "-"), BP0038 Kacang panjang (80 kuintal 2023; 2024–2025 "-"), BP0043 Ketimun (325 kuintal 2023; 2024–2025 "-"), BP0064 Serai (7.055 kg 2025*), BP0065 Temukunci (2.161 kg 2024), BP0068 Jeruk manis (Jeruk Siam/Keprok 5.261 kuintal 2025*), BP0071 Susu sapi (Sapi Perah 151 ekor/susu 368.285; unit ambigu), ditambah bukti parsial bahan mentah untuk bahan olahan (BP0003 ubi kayu, BP0031/BP0040 kelapa, BP0057 tebu) yang **tidak** dihitung sebagai produksi bahan olahan.
- Sumber: BPS Kabupaten Madiun DDA 2026 (S01), BRS BPS padi (S02–S03), RPJMD Kabupaten Madiun 2025–2029 (S04), berita sekunder S07–S09.

## 2. Berapa yang memiliki bukti perdagangan/pasar Kabupaten Madiun?
**21 bahan** memiliki bukti pasar lokal:
- **19 bahan** dari SISKAPERBAPO Kabupaten Madiun 2026-12-19 (S11): BP0001 Beras Medium, BP0005 Terigu Protein Sedang Kemasan, BP0008 Telur Ayam Ras, BP0009 Daging Ayam Ras, BP0010 Daging Sapi Paha Belakang, BP0013 Kacang Tanah, BP0018 Kol/Kubis, BP0019 Tomat Merah, BP0020 Cabe Merah Besar, BP0021 Cabe Rawit Merah, BP0022 Bawang Merah, BP0023 Bawang Putih Sinco/Honan, BP0033 Minyak Goreng Curah, BP0036 Buncis, BP0041 Kentang, BP0049 Wortel, BP0056 Garam Halus, BP0057 Gula Kristal Putih, BP0072 Susu Bubuk Bendera/Indomilk.
- **1 bahan** dari FishInfo Jatim Dinas Kelautan dan Perikanan Provinsi Jatim 13–19 Des 2026 (S12): BP0011 Ikan Mas Kabupaten Madiun Rp34.000/kg.
- **1 bahan** dari berita lokal Tribun Jatim 12 Des 2026 Pasar Pagotan (S13): BP0053 Cabai Hijau Rp37.000/kg (REVIEWED, satu pedagang).
- **52 bahan** tidak ditemukan di ketiga sumber pasar yang diperiksa; ini bukan bukti tidak tersedia, melainkan bukti belum ditemukan (perlu survei pasar).

## 3. Berapa yang memiliki bukti produksi dan pasar sekaligus?
**14 bahan**: BP0001, BP0008, BP0009, BP0010, BP0013, BP0018, BP0019, BP0020, BP0021, BP0022, BP0023, BP0036, BP0041, BP0049.
(14 bahan dengan bukti produksi dan pasar langsung: Beras, Telur Ayam Ras, Daging Ayam, Daging Sapi, Kacang Tanah, Kubis, Tomat, Cabai Besar, Cabai Rawit, Bawang Merah, Bawang Putih, Buncis, Kentang, Wortel.)

## 4. Berapa yang hanya memiliki proxy Jawa Timur atau nasional?
**0 bahan** yang diklasifikasikan `REGIONAL_PROXY_ONLY` atau `NATIONAL_PROXY_ONLY`. Stage ini memakai bukti Kabupaten Madiun (BPS/Dinas/portal pasar Kabupaten) dan tidak memakai data provinsi/nasional sebagai klaim lokal. Sumber Kota Madiun (S14) hanya pembanding wilayah dan tidak dipakai untuk Kabupaten Madiun.

## 5. Berapa yang memiliki bukti musiman?
**1 bahan** (BP0001, padi/beras) memiliki indikasi pola panen musiman terbatas: April puncak panen 11.781 ha/69.944 ton GKG; Februari terendah 5.208 ton GKG (BPS via Radar Madiun 1 Sep 2026; REVIEWED, media sekunder). Ini **bukan** tabel bulanan resmi 12 bulan dan bukan bukti ketersediaan beras setiap bulan. **72 bahan lain: NO_SEASONAL_EVIDENCE**; RPJMD hanya memberi narasi umum pola tanam lahan kering tanpa bulan/kuantitas. Tidak ada data musiman yang dikarang atau diturunkan dari data tahunan.

## 6. Berapa yang belum memiliki bukti lokal memadai?
- **35 bahan** tanpa bukti lokal langsung (28 `EVIDENCE_INSUFFICIENT` + 7 `IDENTITY_UNRESOLVED`): BP0002, BP0003, BP0004, BP0006, BP0007, BP0012, BP0014, BP0015, BP0017, BP0027, BP0028, BP0029, BP0030, BP0031, BP0032, BP0034, BP0035, BP0037, BP0040, BP0042, BP0044, BP0046, BP0047, BP0048, BP0050, BP0052, BP0054, BP0055, BP0058, BP0059, BP0060, BP0062, BP0063, BP0066, BP0067.
- Ditambah bahan yang hanya punya salah satu jenis bukti: produksi saja **16** bahan; pasar saja **7** bahan; dan 1 bahan `NOT_APPLICABLE` (BP0073 Air, bukti utilitas PDAM 11.560.860 m3 2025).
- Ringkasan klasifikasi: {'LOCAL_PRODUCTION_AND_MARKET_CONFIRMED': 14, 'IDENTITY_UNRESOLVED': 7, 'EVIDENCE_INSUFFICIENT': 28, 'LOCAL_MARKET_CONFIRMED': 7, 'LOCAL_PRODUCTION_CONFIRMED': 16, 'NOT_APPLICABLE': 1}.

## 7. Komoditas mana yang identitasnya belum cocok?
- **IDENTITY_UNRESOLVED (7 bahan)**: BP0002 Beras jagung putih (IDENTITY_UNRESOLVED); BP0012 Ikan teri (IDENTITY_UNRESOLVED); BP0035 Belimbing wuluh (IDENTITY_UNRESOLVED); BP0037 Jagung muda (IDENTITY_UNRESOLVED); BP0052 Cabai (IDENTITY_UNRESOLVED); BP0058 Jeruk nipis (IDENTITY_UNRESOLVED); BP0066 Beras untuk kuah menir (IDENTITY_UNRESOLVED).
  - BP0002 Beras jagung putih: hanya ada Jagung Pipilan Kering/Jagung umum; bukan beras jagung.
  - BP0012 Ikan teri: sumber pasar Ikan Asin Teri (asin) ≠ ikan teri kering_mentah.
  - BP0035 Belimbing wuluh: produksi Belimbing (belimbing manis/star fruit) ≠ belimbing wuluh (Averrhoa bilimbi).
  - BP0037 Jagung muda: produksi Jagung umum/baby corn tidak dibedakan; master ambigu S32.
  - BP0052 Cabai: produksi cabai spesifik (besar/keriting/rawit) tidak dapat dipilih untuk master generik ambigu.
  - BP0066 Beras untuk kuah menir: produksi beras umum tidak membuktikan menir/kuah menir.
- **Parsial/varian**: BP0046 Pisang kluthuk dan BP0067 Pisang kepok (produksi hanya Pisang umum 115.921 kuintal), BP0048 Tomat hijau (produksi Tomat umum 392 kuintal), BP0068 Jeruk manis (Jeruk Siam/Keprok), BP0035, BP0045/BP0070 Nanas duplikat, BP0020/Cabai merah (Cabe Besar), BP0021/Cabai rawit (Rawit Merah), BP0009 ayam (Ayam umum), BP0010 sapi (Sapi Potong), BP0023 bawang putih (2025 "-"), BP0057 gula pasir (tebu/produk olahan), BP0072 susu bubuk (produk olahan).

## 8. Sumber mana yang paling kuat dan sumber mana yang masih terbatas?
**Paling kuat / primer:**
- **S01 BPS Kabupaten Madiun — Kabupaten Madiun Dalam Angka 2026** (PDF 33,9 MB, 716.164 karakter; Tabel 5.1.4, 5.1.6, 5.1.8, 5.1.14, 5.2.2, 6.3): sumber produksi utama; diverifikasi langsung. Catatan anomali Tabel 5.1.8 dan 5.2.2.
- **S02/S03 BPS Kabupaten Madiun BRS padi 2024 dan 2025 sementara**: angka padi 437.458 ton GKG (2024) dan 474.087 ton GKG (2025 sementara, 81.203 ha).
- **S04 RPJMD Kabupaten Madiun 2025–2029 (Perda 3/2025)** Tabel 2.20–2.25, 2.94: produksi 2024 sayur, buah, biofarmaka, peternakan, perikanan; **konflik** Tabel 2.94 padi 599.098,37 ton vs BPS 437.458 ton dan unit susu/telur ambigu.
- **S11 SISKAPERBAPO Kabupaten Madiun 2026-12-19** dan **S12 FishInfo Jatim Dinas Kelautan dan Perikanan Jatim 13–19 Des 2026**: bukti pasar primer.
**Terbatas / sekunder:**
- **S06 URL lama dataset** gagal memuat tabel (HTTP 200, "Gagal Memuat Tabel Statistik").
- **S07 Radar Madiun (kutipan BPS) 1 Sep 2026**: angka 480.264 ton GKG, beras 277.314 ton, puncak April/terendah Februari — sekunder; **S03** sementara 474.087 ton berbeda.
- **S08 ANTARA 6 Apr 2026** (padi 474.087 ton; porang) dan **S09 ANTARA 12 Mei 2026** (luas sawah 32.418 ha; GKP Rp7.500–7.700) — konteks sekunder.
- **S13 Tribun Jatim 12 Des 2026** — satu pedagang Pasar Pagotan, hanya untuk cabai hijau.
- **S14 ANTARA Kota Madiun** — wilayah Kota Madiun, bukan Kabupaten; tidak dipakai.
- **S10 BBPP Ketindan** — berita kegiatan tanam, bukan data statistik.
- **S05 DDA 2025** — metadata pembanding, tidak dipakai angka.

## 9. Apakah 10 observasi produksi lama valid dan dapat dipertahankan?
**Ya, dengan catatan.** 9 dari 10 nilai **identik** dengan DDA 2026 Tabel 5.1.14 2025*: Alpukat 20.548; Belimbing 3.903; Durian 104.101,86; Jambu Biji 10.321; Jengkol 306; Jeruk Siam/Keprok 5.261; Mangga 517.394,67; Nanas 4; Pisang 115.921 (kuintal). **LOC010 Semangka** tetap `missing` di tabel tahunan, tetapi DDA 2026 Tabel 5.1.4 memuat **350 kuintal (2025*)** → tambahkan observasi baru, jangan anggap nol. URL lama BPS tidak berfungsi (Gagal Memuat Tabel); ganti rujukan ke DDA 2026. 10 observasi lama dipertahankan; `id_bahan` tetap kosong di file sumber dan kandidat pemetaan dicatat di file review (tidak diubah).

## 10. Apakah seluruh file asli dan database tetap identik?
**Ya.** Hash seluruh file `DatasetV2/`, `Dataset/`, output Stage 5B.3.2/5B.3.3/5B.3.4/5B.3.5/5B.3.5.1/5B.3.6, `AUDIT_5B31`, dan database development identik sebelum/sesudah: **True**. `06_ketersediaan_bahan_lokal.csv` SHA256 = `f597473c296290b96470e75c5ba06277b8562b6c16ce49130aefa1bd3c651d75`; snapshot byte-identik = True; `02_master_bahan_pangan.csv` SHA256 = `bbb9e8258348773ecebc2ae209444b2a4e668c41467973650d150237f5d5d102`; DB SHA256 = `de3147587c61250a1160780e903286f3a93d2d0a36c3a024e56b93e24b87447f`, MD5 = `b7317468cf7db8eec9ce378eace08bab`. Tidak ada perubahan pada dataset, database, schema/ORM/migration, backend, API, recommender, formula biaya/SAW/Andil/GGL, frontend, dependensi, atau konfigurasi.

## 11. Rekomendasi tahap berikutnya
1. Ganti URL rujukan 10 observasi lama ke halaman publikasi DDA 2026/tautan tabel yang berfungsi; tambahkan observasi Semangka 350 kuintal (2025*) dari Tabel 5.1.4.
2. Klarifikasi ke BPS/Dinas: konflik padi 437.458 vs 599.098,37 ton; 474.087 sementara vs 480.264 final; anomali Tabel 5.1.8 (Jahe/Laos/Kencur/Kunyit) dan Tabel 5.2.2 (Tebu); unit tabel peternakan.
3. Lakukan survei pasar Dinas/BPS untuk 52 bahan yang tidak muncul di S11/S12/S13; jangan menyimpulkan tidak tersedia.
4. Kumpulkan kalender tanam/panen dan laporan pasokan bulanan resmi sebelum memberi label musiman; saat ini hanya BP0001 punya indikasi REVIEWED.
5. Verifikasi manusia untuk pemetaan varietas/identitas: BP0035, BP0037, BP0046, BP0048, BP0052, BP0058, BP0066, BP0067, BP0045/BP0070, BP0038/BP0043 (data 2023), BP0023 (data 2024), BP0024–BP0026/BP0061 (Tabel 5.1.6 2025* sementara), BP0071 (unit).
6. Jangan mengimpor/mengubah DatasetV2 atau database; Stage 5B.3.7 hanya audit dan rekomendasi. Tunggu persetujuan eksplisit untuk integrasi.

## Lampiran: file output
1. `LOCAL_PRODUCTION_SOURCE_DISCOVERY.csv`
2. `LOCAL_PRODUCTION_SOURCE_VERIFICATION.csv`
3. `LOCAL_PRODUCTION_OBSERVATION_AUDIT.csv`
4. `LOCAL_MARKET_AVAILABILITY_DISCOVERY.csv`
5. `LOCAL_SEASONALITY_DISCOVERY.csv`
6. `LOCAL_COMMODITY_IDENTITY_MATCHING.csv`
7. `LOCAL_73_INGREDIENT_ASSESSMENT.csv`
8. `LOCAL_COMMODITY_EVIDENCE_GAP_REGISTER.csv`
9. `LOCAL_COMMODITY_REMEDIATION_CHANGELOG.csv`
10. `LOCAL_COMMODITY_SOURCE_BIBLIOGRAPHY.md`
11. `LOCAL_COMMODITY_SOURCE_BIBLIOGRAPHY.csv`
12. `LOCAL_COMMODITY_DATASET_SNAPSHOT.csv`
13. `LOCAL_COMMODITY_REMEDIATION_VALIDATION.md`
14. `LOCAL_COMMODITY_REMEDIATION_FINAL_REPORT.md`

**STOP — Stage 5B.3.7 selesai. Tidak memulai Stage 5B.3.8, tidak mengintegrasikan hasil ke database, dan tidak mengubah formula/sistem NutriVillage AI.**
