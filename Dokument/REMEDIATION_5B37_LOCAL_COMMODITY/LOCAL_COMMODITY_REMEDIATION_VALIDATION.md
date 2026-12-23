# Validasi Remediasi Komoditas Lokal — Stage 5B.3.7

Tanggal: 2026-12-19T19:09:18  
Folder output: `Dokument/REMEDIATION_5B37_LOCAL_COMMODITY/`

## 1. Baseline dan Sumber Aktual
- File produksi lokal aktual: `/home/amputra/Downloads/Project Nutrivillage AI/NEW/DatasetV2/NutriVillage_AI_Dataset_FINAL_UJI/06_ketersediaan_bahan_lokal.csv` — **10 observasi**, 12 kolom (`id_observasi, id_bahan, komoditas, wilayah, jenis_data, tahun, nilai, satuan, instansi_sumber, url_sumber, status_data, catatan`).
- Snapshot byte-identik: `LOCAL_COMMODITY_DATASET_SNAPSHOT.csv` → **True**; SHA256 `f597473c296290b96470e75c5ba06277b8562b6c16ce49130aefa1bd3c651d75`.
- Master bahan: `02_master_bahan_pangan.csv` 73 baris; master tidak diubah (SHA256 `bbb9e8258348773ecebc2ae209444b2a4e668c41467973650d150237f5d5d102`).
- Dataset aktual tidak memiliki file musim/ketersediaan pasar terpisah; hanya 10 observasi produksi tahunan BPS 2025.
- 14 sumber diperiksa/dicatat (S01–S14): 7 `OFFICIAL_PRIMARY_VERIFIED` (S01–S05, S11, S12), 1 `OFFICIAL_SECONDARY_VERIFIED` (S10), 5 `SECONDARY_SOURCE_VERIFIED` (S07, S08, S09, S13, S14), dan 1 `INACCESSIBLE` (S06, URL lama BPS). S14 adalah pembanding wilayah Kota Madiun dan tidak dipakai untuk Kabupaten Madiun.

## 2. Audit 10 Observasi Lama
- 10/10 observasi lama diperiksa; **9 nilai identik** dengan BPS DDA 2026 Tabel 5.1.14 2025* (Alpukat 20.548; Belimbing 3.903; Durian 104.101,86; Jambu Biji 10.321; Jengkol 306; Jeruk Siam/Keprok 5.261; Mangga 517.394,67; Nanas 4; Pisang 115.921; satuan kuintal).
- **LOC010 Semangka**: nilai kosong/`missing` di Tabel 5.1.14 (tahunan) **tetapi ditemukan 350 kuintal (2025*) di Tabel 5.1.4 (semusim)**; rekomendasi tambahkan observasi baru, jangan mengisi nol.
- URL lama BPS (slug 2023) HTTP 200 tetapi halaman berjudul **"Gagal Memuat Tabel Statistik"**; angka diverifikasi melalui DDA 2026 PDF, bukan dari URL lama. Rekomendasi ganti URL rujukan.
- Seluruh 10 observasi lama tetap `id_bahan=''` di file sumber (tidak diubah stage ini); kandidat pemetaan dicatat di `LOCAL_COMMODITY_IDENTITY_MATCHING.csv` dan `LOCAL_PRODUCTION_OBSERVATION_AUDIT.csv`.

## 3. Bukti Produksi Lokal (Kabupaten Madiun)
- Sumber produksi utama: **Kabupaten Madiun Dalam Angka 2026 (BPS Kabupaten Madiun)** Tabel 5.1.4 (sayur/buah semusim), 5.1.6 (biofarmaka), 5.1.8 (biofarmaka, hati-hati anomali), 5.1.14 (buah tahunan), 5.2.2 (perkebunan), 6.3 (PDAM); **BRS BPS padi 2024/2025**; **RPJMD Kabupaten Madiun 2025–2029** Tabel 2.20–2.25 dan 2.94.
- Bahan dengan bukti produksi lokal (EXACT/STRONG_WITH_CAVEAT): **30**; status rinci: {'STRONG_MATCH_WITH_CAVEAT': 14, 'PARTIAL_MATCH': 12, 'NO_MATCH': 26, 'EXACT_MATCH': 16, 'IDENTITY_UNRESOLVED': 4, 'NOT_APPLICABLE': 1}.
- Bukti produksi **bukan** bukti pasar dan **bukan** bukti musiman; semuanya dipisah dalam kolom klasifikasi.
- **Konflik/keterbatasan sumber**: (a) BPS padi 2024 437.458 ton GKG vs RPJMD/Dinas Tabel 2.94 599.098,37 ton; (b) BPS 2025 sementara 474.087 ton (S03) vs final diberitakan 480.264 ton (S07); (c) Tabel 5.1.8 DDA 2026 2025* untuk Jahe/Laos/Kencur/Kunyit identik dengan luas Tabel 5.1.7 sehingga dipakai Tabel 5.1.6; (d) Tabel 5.2.2 Tebu 2025* 13.416,4 ton vs 2023 171.261,5 ton/RPJMD 176.160 ton; (e) RPJMD Tabel 2.24 unit kolom telur/susu tidak seragam; (f) RPJMD Tabel 2.94 599.098,37 ton tidak dipakai sebagai angka utama.
- Sumber sekunder (Radar Madiun, ANTARA, Tribun) hanya dipakai untuk angka yang memang diberitakan dan selalu ditandai REVIEWED/secondary.

## 4. Bukti Pasar Kabupaten Madiun
- S11 SISKAPERBABO Kabupaten Madiun 2026-12-19: 41 komoditas bernilai >0; **19** dapat dipetakan ke master (Beras Medium, Terigu Protein Sedang Kemasan, Telur Ayam Ras, Daging Ayam Ras, Daging Sapi Paha Belakang, Kacang Tanah, Kol/Kubis, Tomat Merah, Cabe Merah Besar, Cabe Rawit Merah, Bawang Merah, Bawang Putih Sinco/Honan, Minyak Goreng Curah, Buncis, Kentang, Wortel, Garam Halus, Gula Kristal Putih, Susu Bubuk Bendera/Indomilk).
- S12 FishInfo Jatim (Dinas Kelautan dan Perikanan Jatim) 13–19 Des 2026: **Ikan Mas Kabupaten Madiun** → 1 bahan (BP0011).
- S13 Tribun Jatim 12 Des 2026 Pasar Pagotan: **Cabai Hijau** → 1 bahan (BP0053), status REVIEWED/sumber sekunder.
- Total **21** bahan dengan bukti pasar Kabupaten Madiun (EXACT/STRONG_WITH_CAVEAT; 19 S11 + 1 S12 + 1 S13). `LOCAL_MARKET_AVAILABILITY_DISCOVERY.csv` mencatat 73 bahan; 52 tidak ditemukan di tabel pasar yang diperiksa dan **tidak otomatis berarti tidak tersedia**.
- Harga dari S11/S12/S13 hanya dipakai sebagai penanda keberadaan komoditas di tabel pasar; tidak ada perubahan status harga Stage 5B.3.6.

## 5. Bukti Musiman
- Hanya **1 bahan** (BP0001, padi/beras) memiliki indikasi pola panen: April puncak 11.781 ha/69.944 ton GKG; Februari terendah 5.208 ton GKG (BPS via Radar Madiun, REVIEWED, berita sekunder). Ini **bukan** tabel 12 bulan resmi dan **bukan** bukti beras tersedia setiap bulan.
- **0** bahan lain memiliki kalender tanam/panen, laporan pasokan bulanan, atau data distribusi bulanan spesifik. Semua berstatus `NO_SEASONAL_EVIDENCE`.
- RPJMD hanya memuat narasi umum pola tanam lahan kering (padi musim hujan; jagung/tembakau/palawija musim kemarau) tanpa bulan/kuantitas → dicatat sebagai `NARRATIVE_PATTERN_ONLY`, tidak dipakai sebagai label musiman.

## 6. Pemetaan 73 Bahan dan Klasifikasi
- `LOCAL_73_INGREDIENT_ASSESSMENT.csv`: **73 baris unik** (semua ID master tepat satu kali; tidak ada ID baru/duplikat).
- Klasifikasi utama: {'LOCAL_PRODUCTION_AND_MARKET_CONFIRMED': 14, 'IDENTITY_UNRESOLVED': 7, 'EVIDENCE_INSUFFICIENT': 28, 'LOCAL_MARKET_CONFIRMED': 7, 'LOCAL_PRODUCTION_CONFIRMED': 16, 'NOT_APPLICABLE': 1}.
- Bukti produksi lokal: **30**; bukti pasar lokal: **21**; keduanya: **14**; hanya produksi: **16**; hanya pasar: **7**.
- Kualitas: {'REVIEWED': 31, 'UNVERIFIED': 7, 'NOT_AVAILABLE': 28, 'VERIFIED': 7}.
- `LOCAL_COMMODITY_IDENTITY_MATCHING.csv`: 114 baris pemetaan (produksi dan pasar) termasuk komoditas sumber yang tidak dipetakan; status `IDENTITY_UNRESOLVED` pada BP0002, BP0012, BP0035, BP0037, BP0052, BP0058, BP0066.
- `LOCAL_COMMODITY_EVIDENCE_GAP_REGISTER.csv`: 73 baris semua bahan; 35 bahan tanpa bukti lokal langsung (EVIDENCE_INSUFFICIENT + IDENTITY_UNRESOLVED); daftar: BP0002, BP0003, BP0004, BP0006, BP0007, BP0012, BP0014, BP0015, BP0017, BP0027, BP0028, BP0029, BP0030, BP0031, BP0032, BP0034, BP0035, BP0037, BP0040, BP0042, BP0044, BP0046, BP0047, BP0048, BP0050, BP0052, BP0054, BP0055, BP0058, BP0059, BP0060, BP0062, BP0063, BP0066, BP0067.
- Konsistensi: seluruh ID di identity matching, gap register, assessment, dan changelog merujuk ID master yang sama; tidak ada ID sendiri.

## 7. Integritas File dan Database
- Hash seluruh file `DatasetV2/`, `Dataset/`, output Stage 5B.3.2/5B.3.3/5B.3.4/5B.3.5/5B.3.5.1/5B.3.6, AUDIT_5B31, dan database development identik sebelum/sesudah: **True**.
- `06_ketersediaan_bahan_lokal.csv` SHA256 = `f597473c296290b96470e75c5ba06277b8562b6c16ce49130aefa1bd3c651d75` (tidak berubah); snapshot byte-identik = True; `02_master_bahan_pangan.csv` SHA256 = `bbb9e8258348773ecebc2ae209444b2a4e668c41467973650d150237f5d5d102`.
- Database `~/.nutrivillage/nv_demo.db` SHA256 = `de3147587c61250a1160780e903286f3a93d2d0a36c3a024e56b93e24b87447f`; MD5 = `b7317468cf7db8eec9ce378eace08bab`; tidak berubah.
- Tidak ada perubahan pada DatasetV2, master, gizi, resep, harga, database, schema/ORM/migration, backend, API, recommender, formula SAW/Andil/GGL/biaya, frontend, dependensi, atau konfigurasi. Semua output hanya di `/home/amputra/Downloads/Project Nutrivillage AI/NEW/Dokument/REMEDIATION_5B37_LOCAL_COMMODITY`.

## 8. Keterbatasan
- Data produksi BPS sebagian tahun 2025* angka sementara; beberapa tabel DDA 2026 memiliki anomali internal (lihat above).
- Data produksi tahunan tidak membuktikan ketersediaan pasar, stok, atau musim; tidak ada data musiman bulanan resmi.
- Bukti pasar hanya snapshot 1 tanggal dan 4 pasar; 52 bahan tidak muncul di tabel pasar yang diperiksa (bukan berarti tidak tersedia).
- Sumber sekunder (Radar, ANTARA, Tribun, Kemenpertanian/BBPP) tidak menggantikan sumber primer; beberapa angka berbeda antar sumber dan dicatat.
- Identitas beberapa bahan belum cocok (lihat gap register).
