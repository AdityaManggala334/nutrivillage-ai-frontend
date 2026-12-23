# Validasi Review Stage 5B.3.5.1 — Recipe Source Verification & Remediation Review

Tanggal: 2026-12-19T18:10:59  
Folder output: `Dokument/REVIEW_5B351_RECIPE_VERIFICATION/`  
Folder yang direview: `Dokument/REMEDIATION_5B35_RECIPE_DISCOVERY/` (tidak diubah)

## 1. Metode Pemeriksaan
- Seluruh 119 URL unik pada `RECIPE_SOURCE_DISCOVERY.csv`/`RECIPE_SOURCE_BIBLIOGRAPHY.csv` diambil ulang secara independen dengan HTTP GET (User-Agent browser) pada 2026-12-19, disimpan ke `/tmp/opencode/review_5b351_pages/`, dan judul/teksnya dibandingkan dengan 120 menu.
- PDF jurnal H28 diunduh terpisah lalu diekstrak dengan `pdftotext` (47.807 karakter).
- Seluruh file S35 aktual dibaca dan nama kolom diperiksa langsung (bukan diasumsikan). Stage 5B.3.2/5B.3.3/5B.3.4 dipakai untuk interpreting identitas/karantina.
- Tidak ada file S35, DatasetV2, database, backend, frontend, atau konfigurasi yang diubah.

## 2. Ringkasan Bukti Sumber (120 menu)
- HTTP 200: 110/120 menu (109 URL unik 200; B03/B04 berbagi URL yang sama).
- `FULL_PAGE_VERIFIED`: 98
- `OFFICIAL_DOCUMENT_VERIFIED`: 1
- `URL_ACCESSIBLE_BUT_INCOMPLETE`: 11
- `INACCESSIBLE`: 10
- `SNIPPET_ONLY` (taksonomi): 0
- `NO_EVIDENCE`: 0
- URL tidak dapat diakses: 10 (B10, H05, H07, H33, H35, K05, K09, N19, S11, S22)
- Halaman terbuka tetapi tidak lengkap: 11 (B15, H03, H06, H09, H12, H16, H18, H29, N12, N18, S29)

## 3. Klasifikasi Match Sebelum dan Sesudah
- Sebelum: {'PARTIAL_MATCH': 28, 'STRONG_MATCH': 30, 'EXACT_MATCH': 62}
- Sesudah: {'WEAK_MATCH': 19, 'PARTIAL_MATCH': 27, 'EXACT_MATCH': 51, 'STRONG_MATCH': 23}
- Baris berubah: 38/120.
- Perubahan utama: 18 menu EXACT_MATCH/STRONG_MATCH diturunkan ke PARTIAL_MATCH (10 EXACT + 8 STRONG); 18 menu PARTIAL_MATCH diturunkan ke WEAK_MATCH (B01–B14, K09, H18, M01, M02); S20 EXACT_MATCH→WEAK_MATCH; H08 PARTIAL_MATCH→STRONG_MATCH; total 38 baris berubah; halaman penuh lain dipertahankan dengan alasan spesifik di `RECIPE_MATCH_REASSESSMENT.csv`.

## 4. Audit 7 Resep / 9 Komponen / 38 Metode
- 7 resep dengan perubahan: seluruh halaman sumber dapat diakses/difetch ulang (S02 kini juga full page HTTP 200).
- 9 komponen: aritmetika ulang True; semua selisih pembulatan <= 0.0034 g; satuan True; namun **basis satu porsi dataset tidak terbukti** (04 tidak punya kolom porsi; S34 `jumlah_porsi=unknown`) → seluruh 9 komponen dan 7 resep berstatus `NEEDS_HUMAN_REVIEW`.
- 38 baris metode: 38 baris diperiksa; {'VALIDATED_WITH_CAVEAT': 21, 'VALIDATED': 17}; tidak ada tambahan suhu/durasi/retensi minyak baru di luar sumber; 2 resep memuat frasa persiapan ringkas yang merupakan inferensi dari daftar bahan (H34, N01).
- `RECIPE_PORTION_CONVERSION_VERIFICATION.csv`: 9 baris konversi dihitung ulang; semua faktor konsisten per resep; 0 kesalahan aritmetika; status NHR karena basis porsi.

## 5. Audit Yield/Porsi
- Klaim porsi S35: 75; terkonfirmasi halaman/dokumen resmi: 66; snippet-only/belum terkonfirmasi: 8 (7 snippet-only + 1 klaim B07 tidak ditemukan di halaman); 1 baris N17 bukan klaim porsi.
- Semua 120 baris `berat_hasil_masak_g`, `berat_per_porsi_g`, `cooking_yield` tetap `unknown`; 0 nilai yield/berat terverifikasi. H28 (150 g produk per porsi) dan H38 (120–125 g per patty) adalah konteks ukuran produk, bukan cooking yield dataset.

## 6. Karantina Final
- Distribusi final: {'D_karantina': 109, 'C_draft_rekonstruksi': 8, 'B_siap_dengan_catatan': 3}; rekomendasi: {'belum_boleh_digunakan_untuk_perhitungan_final': 105, 'dapat_digunakan_untuk_katalog': 8, 'dapat_digunakan_untuk_perhitungan_setelah_verifikasi': 4, 'dapat_ditinjau_untuk_perhitungan': 3}.
- Lima dimensi dipisah pada `RECIPE_QUARANTINE_REASSESSMENT_FINAL.csv`; tidak ada resep dipromosikan menjadi verified.

## 7. Integritas
- Hash seluruh file `DatasetV2/`, `Dataset/`, output Stage 5B.3.2/5B.3.3/5B.3.4/5B.3.5, dan database development identik sebelum/sesudah: **True**.
- `04_resep_bahan.csv` SHA256 = `978b9b78d3cfa533f3a85fdd20614d90622abe93f5dc66a5a09674e6b879fcdb` (tidak berubah); `RECIPE_DATASET_SNAPSHOT.csv` byte-identik dengan file asli: True.
- Database `~/.nutrivillage/nv_demo.db` SHA256 = `de3147587c61250a1160780e903286f3a93d2d0a36c3a024e56b93e24b87447f`; MD5 = `b7317468cf7db8eec9ce378eace08bab`; tidak berubah.
- Identitas/relasi: 120 id_resep=True, 120 id_hidangan=True, 625 baris=True, 45 id_bahan=True, FK valid=True.
- Tidak ada perubahan pada DatasetV2, S35, database, schema/ORM/migration, backend, recommender, frontend, dependensi, atau konfigurasi. Semua output baru hanya di `/home/amputra/Downloads/Project Nutrivillage AI/NEW/Dokument/REVIEW_5B351_RECIPE_VERIFICATION`.
