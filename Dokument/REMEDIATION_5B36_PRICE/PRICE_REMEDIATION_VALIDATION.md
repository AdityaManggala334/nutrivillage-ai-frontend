# Validasi Remediasi Harga — Stage 5B.3.6

Tanggal: 2026-12-19T18:29:39  
Folder output: `Dokument/REMEDIATION_5B36_PRICE/`

## 1. Baseline dan Struktur
- File harga aktual: `/home/amputra/Downloads/Project Nutrivillage AI/NEW/DatasetV2/NutriVillage_AI_Dataset_FINAL_UJI/05_harga_bahan.csv` — 73 baris, 11 kolom. `PRICE_DATASET_SNAPSHOT.csv` byte-identik dengan file asli: **True**.
- Jumlah ID bahan unik: **73/73**; urutan ID di `05_harga_bahan_remediated.csv` sama: **True**; field sama: **True**; FK ke master valid: **True**.
- Tidak ada baris/ID dihapus; satuan tetap kg/liter: {'kg': 71, 'liter': 2} (tidak ada konversi ml→g atau 1 ml = 1 gram).
- Status lama: {'bersumber_sekunder_teridentifikasi': 16, 'asumsi_uji': 56, 'asumsi_biaya_nol': 1}; status baru: {'REVIEWED': 13, 'UNVERIFIED': 51, 'VERIFIED': 9}.
- Wilayah lama (kanonik): {'KOTA_MADIUN': 4, 'PROXY_JAWA_TIMUR': 64, 'KABUPATEN_MADIUN': 5}; wilayah baru (kanonik): {'KABUPATEN_MADIUN': 22, 'PROXY_JAWA_TIMUR': 50, 'KOTA_MADIUN': 1}.

## 2. Pencarian dan Bukti
- Seluruh **73/73** bahan memiliki baris pencarian di `PRICE_SOURCE_DISCOVERY.csv` (`search_performed=ya`).
- 19 sumber diperiksa dan dicatat di `PRICE_SOURCE_VERIFICATION.csv`/bibliografi: **5 OFFICIAL_PRIMARY_VERIFIED** (S01–S05), **1 OFFICIAL_SECONDARY_VERIFIED** (S06), **10 SECONDARY_SOURCE_VERIFIED**, **2 SNIPPET_ONLY**, **1 INACCESSIBLE**.
- Sumber yang dipakai untuk perubahan harga: S01 (19 bahan), S04 (1), S05 (1), S07 (1) = 22 bahan; **21 bahan memakai sumber resmi primer**, **1 bahan (BP0053) memakai berita lokal sekunder**; 1 baris lama BP0066 tetap memakai proxy sekunder berstatus UNVERIFIED.
- Pemeriksaan tabel/PDF: S01–S03 tabel HTML SISKAPERBAPO diparse (87 baris; harga sekarang); S04 tabel FishInfo Jatim diparse; S05 PDF Perbup 65/2022 diekstrak pdftotext (24.889 karakter) dan tabel Lampiran I diperiksa; S06 metadata JDIH; S07–S19 halaman di-fetch/dicek statusnya.

## 3. Perubahan Harga dan Alasan
- Harga berubah: **22** bahan; nilai harga lama dipertahankan tanpa perubahan: **51** bahan (placeholder UNVERIFIED).
- Status: `VERIFIED` **9**, `REVIEWED` **13**, `UNVERIFIED` **51**, `UNKNOWN` 0, `NOT_AVAILABLE` 0, `ESTIMATED` 0.
- Semua perubahan harga tercatat di `PRICE_REMEDIATION_CHANGELOG.csv` (273 baris perubahan kolom) dengan nilai lama/baru, alasan, URL, status, waktu; snapshot asli tetap tersedia.
- Normalisasi: 2 konversi eksplisit (BP0072 400 g/dos → kg rata-rata dua merek = Rp115.625/kg; BP0073 m3 → liter = Rp3,20/liter); 20 perubahan lain tanpa konversi satuan (langsung kg/liter); 0 asumsi density, 0 asumsi berat buah/ikat.
- BP0073 harga nol lama ditandai **INVALID_ZERO_PRICE** dan diganti tarif resmi PDAM (bukan CONFIRMED_ZERO_PRICE); tidak ada harga nol lain.
- Dua harga per liter: BP0032 tetap 20.000/liter (placeholder UNVERIFIED, tanpa density) dan BP0073 3,20/liter (tarif PDAM REVIEWED); keduanya tetap liter.

## 4. Integritas
- Hash seluruh file `DatasetV2/`, `Dataset/`, output Stage 5B.3.2/5B.3.3/5B.3.4/5B.3.5, review 5B.3.5.1, dan database development identik sebelum/sesudah: **True**.
- `05_harga_bahan.csv` SHA256 sebelum = sesudah = `d2288505277e8bcdc6394a17d6b28c3473b665a41627002d910983e47fd9a17f`.
- `02_master_bahan_pangan.csv` SHA256 = `bbb9e8258348773ecebc2ae209444b2a4e668c41467973650d150237f5d5d102` (tidak berubah); master ingredient/gizi/resep tidak disentuh.
- Database `~/.nutrivillage/nv_demo.db` SHA256 = `de3147587c61250a1160780e903286f3a93d2d0a36c3a024e56b93e24b87447f`; MD5 = `b7317468cf7db8eec9ce378eace08bab`; tidak berubah.
- Tidak ada perubahan pada schema/ORM/migration, backend, API, recommender, frontend, dependensi, konfigurasi, atau formula biaya/SAW/Andil/GGL. Semua output baru ada di `/home/amputra/Downloads/Project Nutrivillage AI/NEW/Dokument/REMEDIATION_5B36_PRICE`.

## 5. Keterbatasan
- Sebagian besar sayur/buah/bumbu/olahan (51 bahan) tidak tersedia di SISKAPERBAPO/FishInfo/Perbup maupun sumber resmi lain yang ditemukan; nilai asumsi lama tetap sebagai placeholder `UNVERIFIED`, bukan harga terverifikasi.
- Harga pasar berfluktuasi (mis. cabai rawit 76.000 pada 12–13 Des vs 61.000 pada 19 Des); tanggal dan cakupan pasar wajib diperhatikan.
- Perbup tarif air yang ditemukan adalah Perbup 65/2022 (berlaku 2023, masih tercatat Berlaku di JDIH BPK); tarif 2026 perlu dikonfirmasi ulang.
- Sumber sekunder lokal (Tribun) hanya laporan satu pedagang; dipakai untuk cabai hijau karena tidak ada di S01.
- Identitas unresolved: BP0002, BP0012, BP0052, BP0066, dan 11 ID ambigu S32 (termasuk BP0030,BP0034,BP0037,BP0040,BP0042,BP0046,BP0050,BP0052,BP0059,BP0062,BP0066) serta duplikasi Nanas BP0045/BP0070 tetap tidak dipaksakan.
