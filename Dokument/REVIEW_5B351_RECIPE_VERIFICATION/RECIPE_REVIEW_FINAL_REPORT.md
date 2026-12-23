# Laporan Akhir Review Stage 5B.3.5.1 — Recipe Source Verification & Remediation Review

Tanggal: 2026-12-19T18:10:59  
Folder output: `Dokument/REVIEW_5B351_RECIPE_VERIFICATION/`  
Status: **LULUS DENGAN CATATAN**

## 1. Jumlah halaman yang berhasil diverifikasi penuh
- `FULL_PAGE_VERIFIED`: **98** menu (HTTP 200, konten resep relevan dapat diperiksa langsung).
- `OFFICIAL_DOCUMENT_VERIFIED`: **1** (H28, PDF jurnal Journal of Tropical AgriFood 2025;7(1):43-51).
- `URL_ACCESSIBLE_BUT_INCOMPLETE`: **11** (halaman terbuka, tetapi daftar bahan/takaran/prosedur tidak lengkap atau hanya listing): B15, H03, H06, H09, H12, H16, H18, H29, N12, N18, S29.
- `INACCESSIBLE`: **10**.
- `SNIPPET_ONLY` (taksonomi): **0**; `NO_EVIDENCE`: **0**. Semua 119 URL unik sudah dicoba diakses ulang; 21 menu tidak dapat diverifikasi penuh (11 incomplete + 10 inaccessible) sehingga bukti efektifnya tetap snippet/HTML shell.

## 2. Jumlah halaman yang hanya memiliki snippet
- Klasifikasi C `SNIPPET_ONLY` = **0** karena setiap URL dilakukan pemeriksaan HTTP; namun **21 menu** hanya memiliki bukti efektif berupa snippet/HTML shell: **11 `URL_ACCESSIBLE_BUT_INCOMPLETE`** dan **10 `INACCESSIBLE`**. Selain itu, 7 klaim porsi snippet-only (H05, H07, H29, H33, H35, N18, S22) dan 1 klaim porsi B07 yang tidak ditemukan di halaman tetap belum terkonfirmasi.

## 3. Jumlah URL yang tidak dapat diakses
Total **10** URL/menu (HTTP non-200 pada 2026-12-19):
- B10: 3 Resep Buah Belimbing yang Bisa Dibuat dari Rumah | tempo.co — https://www.tempo.co/gaya-hidup/3-resep-buah-belimbing-yang-bisa-dibuat-dari-rumah-40459 (HTTP 403)
- H05: Chiken crumble siap digoreng oleh tim pengolahan — https://www.facebook.com/groups/802605289166540/posts/1186613474099051/ (HTTP 400)
- H07: Resep Chicken Popcorn Crispy ala — https://dapurumami.com/resep/chicken-popcorn-crispy-qk3y640i (HTTP 503)
- H33: Tumis Buncis Daging Cincang - Kecap Bango — https://www.bango.co.id/r/tumis-buncis-daging-cincang.html/244849 (HTTP 403)
- H35: Resep Swedish Meatball Ala IKEA! — https://blog.tokowahab.com/resep-swedish-meatball-ala-ikea (HTTP 0)
- K05: Resep Nasi Kuning Rempah ala Diana Didie — https://dapurumami.com/resep/nasi-kuning-rempah-pmo9v64v (HTTP 503)
- K09: Olahan Kentang Kukus Sederhana: Resep Kentang Rebus Kekinian Cuma 4 Bahan — https://notes.tiktok.com/home.dailycious/7190016563871826434?region=id (HTTP 404)
- N19: 7 Resep Bubur Kacang Hijau yang Mudah Dibuat | tempo.co — https://www.tempo.co/gaya-hidup/7-resep-bubur-kacang-hijau-yang-mudah-dibuat-1182702 (HTTP 403)
- S11: Resep Sayur Lodeh Terung Ungu #UUUBarengAjinomoto ala Fettyiik — https://dapurumami.com/resep/sayur-lodeh-terung-ungu-leqg9bi6 (HTTP 503)
- S22: Tumis Jamur — https://www.dapurumami.com/resep/tumis-jamur (HTTP 503)

Halaman terbuka tetapi tidak lengkap:
- B15: Resep Salad Yogurt Buah Naga Sederhana Rumahan di Yummy App — https://www.yummy.co.id/resep/salad-yogurt-buah-naga-indomilk (URL_ACCESSIBLE_BUT_INCOMPLETE)
- H03: Resep Ayam Bakar Madu Kecap Simple di Teflon, Enak dan Nagih — https://www.lemon8-app.com/@hanita.cooking/7268599832007148034?region=id (URL_ACCESSIBLE_BUT_INCOMPLETE)
- H06: Resep Chicken Karaage Renyah, Ide Lauk Bekal Sekolah Anak — https://kompas.com/food/read/2024/09/19/152545375/resep-chicken-karaage-renyah-ide-lauk-bekal-sekolah-anak (URL_ACCESSIBLE_BUT_INCOMPLETE)
- H09: Resep Chicken Black Pepper Mudah & Praktis - Segari — https://segari.id/recipes/chicken-black-pepper (URL_ACCESSIBLE_BUT_INCOMPLETE)
- H12: Resep Rolade Ayam Sayur dan Tips Membuat Kulitnya Menempel — https://kompas.com/food/read/2022/02/19/090300475/resep-rolade-ayam-sayur-dan-tips-membuat-kulitnya-menempel (URL_ACCESSIBLE_BUT_INCOMPLETE)
- H16: Resep Telur Bumbu Bali, Buat yang Kangen Nasi Ayam Bali — https://kompas.com/food/read/2020/09/22/121700575/resep-telur-bumbu-bali-buat-yang-kangen-nasi-ayam-bali (URL_ACCESSIBLE_BUT_INCOMPLETE)
- H18: Resep telur bulat kuah kecap rumahan enak dan mudah — https://cookpad.com/id/cari/telur%20bulat%20kuah%20kecap?page=8 (URL_ACCESSIBLE_BUT_INCOMPLETE)
- H29: Resep Pesmol Ikan Nila Khas Sunda, Bumbu Kuning Pedas Asam — https://www.kompas.com/food/read/2021/01/20/080800475/resep-pesmol-ikan-nila-khas-sunda-bumbu-kuning-pedas-asam (URL_ACCESSIBLE_BUT_INCOMPLETE)
- N12: Resep Pepes Tahu Jamur Kemangi #EVERYDAYCOOKREALFOOD Sederhana Rumahan di Yummy App — https://www.yummy.co.id/resep/pepes-tahu-jamur-kemangi-6 (URL_ACCESSIBLE_BUT_INCOMPLETE)
- N18: Resep Botok Tempe — https://segari.id/recipes/botok-tempe (URL_ACCESSIBLE_BUT_INCOMPLETE)
- S29: Resep Sayur Nangka Muda Khas Padang, Pendamping Ketupat Lebaran — https://www.kompas.com/food/read/2021/05/11/200700875/resep-sayur-nangka-muda-khas-padang-pendamping-ketupat-lebaran- (URL_ACCESSIBLE_BUT_INCOMPLETE)

## 4. Distribusi klasifikasi match sebelum dan sesudah review
| Kategori | Sebelum (S35) | Sesudah review |
|---|---:|---:|
| EXACT_MATCH | 62 | 51 |
| STRONG_MATCH | 30 | 23 |
| PARTIAL_MATCH | 28 | 27 |
| WEAK_MATCH | 0 | 19 |
| NO_MATCH | 0 | 0 |

**38 menu berubah kategori**; alasan spesifik per menu ada di `RECIPE_MATCH_REASSESSMENT.csv`. Contoh:
- B01 Mangga Arumanis / Podang / Gadung: PARTIAL_MATCH → WEAK_MATCH (FULL_PAGE_VERIFIED, HTTP 200). Turun dari PARTIAL_MATCH ke WEAK_MATCH: sumber adalah olahan alternatif berbahan dasar yang sama (Resep Puding Mangga Susu, Lembut Manis Untuk Camilan), bukan hidangan menu 'Mangga Arumanis / Podang / Gadung'; kemiripan terutama bahan/kategori.
- B02 Pisang Raja / Kepok / Ambon: PARTIAL_MATCH → WEAK_MATCH (FULL_PAGE_VERIFIED, HTTP 200). Turun dari PARTIAL_MATCH ke WEAK_MATCH: sumber adalah olahan alternatif berbahan dasar yang sama (Resep Es Pisang Ijo Paling Mudah), bukan hidangan menu 'Pisang Raja / Kepok / Ambon'; kemiripan terutama bahan/kategori.
- B03 Melon Hijau / Oranye: PARTIAL_MATCH → WEAK_MATCH (FULL_PAGE_VERIFIED, HTTP 200). Turun dari PARTIAL_MATCH ke WEAK_MATCH: sumber adalah olahan alternatif berbahan dasar yang sama (Resep Takjil Sop Buah Segar Komplit 20 Porsi, Cocok untuk Sensasi Buka Puasa yang Man), bukan hidangan menu 'Melon Hijau / Oranye'; kemiripan terutama bahan/kategori.
- B04 Semangka Merah / Kuning: PARTIAL_MATCH → WEAK_MATCH (FULL_PAGE_VERIFIED, HTTP 200). Turun dari PARTIAL_MATCH ke WEAK_MATCH: sumber adalah olahan alternatif berbahan dasar yang sama (Resep Takjil Sop Buah Segar Komplit 20 Porsi, Cocok untuk Sensasi Buka Puasa yang Man), bukan hidangan menu 'Semangka Merah / Kuning'; kemiripan terutama bahan/kategori.
- B05 Pepaya California / Lokal: PARTIAL_MATCH → WEAK_MATCH (FULL_PAGE_VERIFIED, HTTP 200). Turun dari PARTIAL_MATCH ke WEAK_MATCH: sumber adalah olahan alternatif berbahan dasar yang sama (MPASI 6 bulan Pure Pepaya), bukan hidangan menu 'Pepaya California / Lokal'; kemiripan terutama bahan/kategori.
- B06 Alpukat Mentega: PARTIAL_MATCH → WEAK_MATCH (FULL_PAGE_VERIFIED, HTTP 200). Turun dari PARTIAL_MATCH ke WEAK_MATCH: sumber adalah olahan alternatif berbahan dasar yang sama (Resep Alpukat Kocok - Orami Recipes), bukan hidangan menu 'Alpukat Mentega'; kemiripan terutama bahan/kategori.
- B07 Jambu Biji Merah: PARTIAL_MATCH → WEAK_MATCH (FULL_PAGE_VERIFIED, HTTP 200). Turun dari PARTIAL_MATCH ke WEAK_MATCH: sumber adalah olahan alternatif berbahan dasar yang sama (Jus Jambu — PanPal), bukan hidangan menu 'Jambu Biji Merah'; kemiripan terutama bahan/kategori.
- B08 Rambutan Lokal: PARTIAL_MATCH → WEAK_MATCH (FULL_PAGE_VERIFIED, HTTP 200). Turun dari PARTIAL_MATCH ke WEAK_MATCH: sumber adalah olahan alternatif berbahan dasar yang sama (Asinan Rambutan Buah Lezat dan Segar - Resep | ResepKoki), bukan hidangan menu 'Rambutan Lokal'; kemiripan terutama bahan/kategori.
- B09 Sirsak Potong: PARTIAL_MATCH → WEAK_MATCH (FULL_PAGE_VERIFIED, HTTP 200). Turun dari PARTIAL_MATCH ke WEAK_MATCH: sumber adalah olahan alternatif berbahan dasar yang sama (Resep Es Sirsak Khas Manado: Kreasi Menu untuk Libur Panjang, Favorit Anak dan Ortu -), bukan hidangan menu 'Sirsak Potong'; kemiripan terutama bahan/kategori.
- B10 Belimbing Manis: PARTIAL_MATCH → WEAK_MATCH (INACCESSIBLE, HTTP 403). Turun dari PARTIAL_MATCH ke WEAK_MATCH: sumber adalah olahan alternatif berbahan dasar yang sama (3 Resep Buah Belimbing yang Bisa Dibuat dari Rumah | tempo.co), bukan hidangan menu 'Belimbing Manis'; kemiripan terutama bahan/kategori.
- B11 Jeruk Siam / Jeruk Keprok: PARTIAL_MATCH → WEAK_MATCH (FULL_PAGE_VERIFIED, HTTP 200). Turun dari PARTIAL_MATCH ke WEAK_MATCH: sumber adalah olahan alternatif berbahan dasar yang sama (Es Jeruk Selasih | Super Indo - Lebih Segar, Lebih Hemat, Lebih Dekat), bukan hidangan menu 'Jeruk Siam / Jeruk Keprok'; kemiripan terutama bahan/kategori.
- B12 Jambu Air / Jambu Citra: PARTIAL_MATCH → WEAK_MATCH (FULL_PAGE_VERIFIED, HTTP 200). Turun dari PARTIAL_MATCH ke WEAK_MATCH: sumber adalah olahan alternatif berbahan dasar yang sama (Resep Asinan Jambu Air oleh eyik - Cookpad), bukan hidangan menu 'Jambu Air / Jambu Citra'; kemiripan terutama bahan/kategori.
- ... total 38 perubahan; lihat `RECIPE_MATCH_REASSESSMENT.csv` untuk alasan tiap baris.

## 5. Hasil verifikasi tujuh resep
- **R_K03 / K03 Nasi Jagung Campur** — Primarasa Nasi Jagung (halaman difetch 200): 100 g beras jagung; 300 g beras; 600 ml air; 1 sdt garam; Untuk: 4 porsi. Perhitungan: BP0002 50.0→25.0 g (100 g beras jagung / 4 porsi = 25, delta 0.0); BP0001 30.0→75.0 g (300 g beras / 4 porsi = 75, delta 0.0); BP0073 130.0→150.0 ml (600 ml air / 4 porsi = 150, delta 0.0). Status perubahan: **NEEDS_HUMAN_REVIEW** (matematika/sumber valid; basis porsi belum terbukti). Metode: VALIDATED_WITH_CAVEAT — Urutan cuci → aron → bubuhkan garam → kukus 30 menit sesuai halaman sumber. Catatan: sumber memakai garam 1 sdt yang tidak ada barisnya di K03; angka 30 menit memang disebut sumber. Catatan: Basis satu porsi dataset tidak terbukti (S34 jumlah_porsi=unknown; 04 tidak punya kolom porsi). Sumber memakai beras jagung generik dan 1 sdt garam yang tidak ada di komponen dataset.
- **R_K04 / K04 Nasi Uduk Gurih** — detikFood Nasi Uduk Sederhana (halaman difetch 200): 300 gram beras putih; 1 lembar daun salam; 2 cm lengkuas; 200 ml santan, beri 1 sdt garam; 400 ml air; Untuk 4 porsi. Perhitungan: BP0032 35.0→50.0 ml (200 ml santan / 4 porsi = 50, delta 0.0). Status perubahan: **NEEDS_HUMAN_REVIEW** (matematika/sumber valid; basis porsi belum terbukti). Metode: VALIDATED_WITH_CAVEAT — Cuci beras → masak bersama bahan hingga air habis → pindah dandang → kukus, sesuai sumber. Catatan: komponen dataset BP0032 bernama "Santan dengan air" sedangkan sumber menulis "santan"; daun salam/lengkuas/air tidak sepenuhnya selaras dengan komponen dataset. Catatan: Basis satu porsi belum terbukti. BP0032 adalah bahan karantina gizi 5B.3.3; nama master "Santan dengan air" vs sumber "santan"; dataset punya bawang merah 3 g yang tidak ada di sumber. ml dipertahankan tanpa density.
- **R_H34 / H34 Semur Daging Sapi Kentang** — detikFood Semur Daging Sapi dan Kentang (halaman difetch 200): 500 g daging sapi has luar; 3 buah kentang; 150 ml kecap manis; 4 sdm minyak; bumbu; Porsi 3. Perhitungan: BP0010 90.0→166.67 g (500 g daging sapi has luar / 3 porsi = 166.6666666666666666666666667, delta 0.0033333333333333333333333). Status perubahan: **NEEDS_HUMAN_REVIEW** (matematika/sumber valid; basis porsi belum terbukti). Metode: VALIDATED_WITH_CAVEAT — Potong daging → tumis bumbu halus → masukkan daging → kentang → air/kecap/cengkeh/daun salam → masak api kecil hingga empuk → sajikan, sesuai sumber. Catatan: "siapkan bumbu halus" adalah inferensi dari daftar bahan bumbu halus, bukan instruksi eksplisit sumber. Catatan: Basis satu porsi belum terbukti. Sumber menyebut "daging sapi has luar" sedangkan dataset BP0010 generik "Sapi, daging, kurus"; berat kotor/bersih sama-sama diisi 166.67 g tanpa bukti BDD/trimming. Kecap 150 ml tidak dikonversi karena BP0030 ambigu.
- **R_H36 / H36 Beef Teriyaki** — detikFood Beef Teriyaki dan Sayuran (halaman difetch 200): 250 g daging sapi sirloin irisan tipis; 2 sdm minyak; 50 g bawang bombay; bumbu shoyu 100 ml; Porsi 4. Perhitungan: BP0010 90.0→62.5 g (250 g daging sapi sirloin / 4 porsi = 62.5, delta 0.0). Status perubahan: **NEEDS_HUMAN_REVIEW** (matematika/sumber valid; basis porsi belum terbukti). Metode: VALIDATED — Biarkan suhu ruang → aduk bumbu → rendam 30 menit → tumis bawang bombay → masukkan daging → air sedikit hingga kuah susut → tumis sayur terpisah → sajikan; semua langkah ada di sumber. Catatan: Basis satu porsi belum terbukti. BP0010 generik vs sirloin; bahan lain (shoyu 100 ml, minyak sdm, bawang bombay) tidak dikonversi/ditambah.
- **R_H37 / H37 Beef Bulgogi** — Orami Resep Bulgogi Daging Sapi (halaman difetch 200): 500 gram sliced beef; 100 gram wortel; 1 bawang bombay; bumbu marinasi; Sajian 4 porsi. Perhitungan: BP0010 90.0→125.0 g (500 g sliced beef / 4 porsi = 125, delta 0.0). Status perubahan: **NEEDS_HUMAN_REVIEW** (matematika/sumber valid; basis porsi belum terbukti). Metode: VALIDATED — Cuci daging → blender bawang putih/bombay/kecap asin → marinasi kulkas 2 jam → potong sayur → grill pan anti lengket api sedang bolak-balik → masukkan bombay & wortel → taburi daun bawang & wijen; sesuai sumber. Catatan: Basis satu porsi belum terbukti. Sumber adalah artikel kumpulan (resep nomor 1); BP0010 generik vs sliced beef; kecap asin 8 sdm tidak dikonversi.
- **R_N01 / N01 Tempe Mendoan** — detikFood Tempe Mendoan Renyah (halaman difetch 200): 125 gr terigu; 15 gr tepung beras; 30 gr maizena; 1 papan tempe; Porsi 4. Perhitungan: BP0005 10.0→31.25 g (125 g terigu / 4 porsi = 31.25, delta 0.00). Status perubahan: **NEEDS_HUMAN_REVIEW** (matematika/sumber valid; basis porsi belum terbukti). Metode: VALIDATED_WITH_CAVEAT — Iris tempe → aduk adonan/bumbu → tuang air bertahap → celup tempe → goreng minyak panas hingga matang/setengah matang → tiriskan → sajikan sambal kecap; sesuai sumber. Catatan: "siapkan bumbu dan campuran tepung" adalah inferensi dari daftar bahan. Catatan: Basis satu porsi belum terbukti. Berat 1 papan tempe tidak diketahui; komponen adonan lain (tepung beras 4 porsi, maizena, bawang, garam, MSG, dll.) tidak ditambahkan; hanya terigu diubah.
- **R_S02 / S02 Sayur Bening Bayam Jagung** — Cookpad Resep Sayur Bening Bayam Jagung oleh Zeita (halaman difetch 200): 1 ikat bayam; 1 bonggol jagung manis; 750 ml air; 3 porsi; didihkan air, masukkan jagung/bumbu, masak, masukkan bayam ±2 menit. Perhitungan: BP0073 100.0→250.0 ml (750 ml air / 3 porsi = 250, delta 0.0). Status perubahan: **NEEDS_HUMAN_REVIEW** (matematika/sumber valid; basis porsi belum terbukti). Metode: VALIDATED — Didihkan air → masukkan jagung, bawang, gula, garam, kaldu → masak hingga jagung matang → masukkan bayam ±2 menit → sajikan; sesuai halaman Cookpad lengkap. Catatan: Basis satu porsi belum terbukti. Sumber memakai jagung manis, bawang putih, gula pasir, kaldu jamur yang tidak sama dengan komponen dataset (BP0037 jagung muda ambigu; tidak ada bawang putih/gula). Halaman kini terverifikasi penuh (bukan snippet lagi).

Ringkasan: seluruh 7 sumber dapat dibuka ulang dan teksnya mendukung arah perubahan; **7/7 berstatus `NEEDS_HUMAN_REVIEW`** karena basis satu porsi dataset tidak dapat dibuktikan (S34 `jumlah_porsi=unknown`; 04 tidak punya kolom porsi). Tidak ada yang `UNSUPPORTED` atau `REJECTED`; jangan otomatis revert karena nilai lama juga tanpa bukti.

## 6. Hasil verifikasi sembilan perubahan komponen
- 9 komponen, 9 perhitungan ulang; **semua aritmetika valid** (selisih pembulatan maksimum 0,0033 g pada H34; lainnya 0).
- Semua satuan dipertahankan; 0 konversi ml→g tanpa density; 3 komponen ml tetap tanpa berat.
- Semua status: **`NEEDS_HUMAN_REVIEW`** karena basis porsi belum terbukti. Komponen g mengubah `berat_kotor_g` dan `berat_bersih_g` bersama `jumlah_bahan`; untuk H34/H36/H37 nilai kotor=bersih tanpa bukti BDD/trimming.
- Rincian di `RECIPE_9_COMPONENT_CHANGE_VERIFICATION.csv`.

## 7. Hasil perhitungan ulang konversi porsi
- Rumus `kuantitas sumber / jumlah porsi sumber`: 9/9 menghasilkan nilai yang sama dengan CSV remediasi setelah pembulatan.
- K03: 100/4=25 g; 300/4=75 g; 600/4=150 ml. K04: 200/4=50 ml. H34: 500/3=166,666…→166,67 g. H36: 250/4=62,5 g. H37: 500/4=125 g. N01: 125/4=31,25 g. S02: 750/3=250 ml.
- Faktor konsisten per resep (K03 memakai 1/4 untuk ketiga komponen); tidak ada komponen lain yang dikonversi sebagian dalam resep yang sama.
- **Temuan kritis:** dataset tidak memiliki bukti eksplisit bahwa kuantitas 04 adalah per satu porsi. S34 mencatat `jumlah_porsi=unknown` untuk semua resep. Sesuai instruksi, seluruh konversi ditandai `NEEDS_HUMAN_REVIEW`; nilai baru dipertahankan sebagai kandidat, bukan final, dan konflik dicatat. Lihat `RECIPE_PORTION_CONVERSION_VERIFICATION.csv`.

## 8. Hasil audit 38 baris metode
- 38 baris (7 resep: K03 3, K04 5, H34 7, H36 6, H37 6, N01 6, S02 5) diperiksa terhadap teks sumber.
- **17 baris `VALIDATED`**, **21 baris `VALIDATED_WITH_CAVEAT`**; 0 baris dengan tambahan suhu/durasi/tingkat kematangan/retensi minyak di luar sumber.
- Catatan: H34 dan N01 memuat frasa persiapan ringkas ("siapkan bumbu halus"/"siapkan bumbu dan campuran tepung") yang merupakan inferensi dari daftar bahan; K03 menyebut garam dan 30 menit sesuai sumber; K04 memakai ekspansi "semua bahan" menjadi bahan bernama. Metode per komponen adalah duplikasi metode resep—bukan 38 metode berbeda.
- Rincian di `RECIPE_38_METHOD_CHANGE_VERIFICATION.csv`.

## 9. Hasil audit 75 klaim informasi porsi
- Total klaim porsi S35: **75**.
- Terkonfirmasi pada halaman lengkap/dokumen resmi: **66** (termasuk tafsir angka kata seperti "empat porsi" H06, "tiga sampai empat porsi" K02, "sekitar satu porsi" H30, dan dokumen resmi H28 "150 gram per porsi").
- Snippet-only/belum terkonfirmasi: **8** (7 klaim snippet-only: H05,H07,H33,H35,S22 pada URL tidak dapat diakses serta H29,N18 pada halaman tidak lengkap; ditambah B07 yang klaim "4 servings" tidak ditemukan di halaman PanPal).
- **N17** bukan klaim porsi: S35 mengisi "Tidak dicantumkan (baris porsi '-')" sebagai `jumlah_porsi_sumber_asli`.
- **H21** ("8 buah") dan **H38** ("4 patty", 120–125 g/patty) adalah jumlah/berat potongan, bukan jumlah porsi.
- **H28** (jurnal) menyebut "Setiap porsi 150 gram fish finger" sebagai ukuran produk per porsi, bukan jumlah porsi resep atau cooking yield.
- **0/120** memiliki bukti `berat_hasil_masak_g`, `berat_per_porsi_g`, atau `cooking_yield`; semuanya tetap `unknown`. Rincian di `RECIPE_YIELD_EVIDENCE_REVIEW.csv`.

## 10. Distribusi status karantina terbaru
- Status akhir: **B_siap_dengan_catatan = 3**, **C_draft_rekonstruksi = 8**, **D_karantina = 109**; tidak ada A/verified.
- Rekomendasi penggunaan: **{'belum_boleh_digunakan_untuk_perhitungan_final': 105, 'dapat_digunakan_untuk_katalog': 8, 'dapat_digunakan_untuk_perhitungan_setelah_verifikasi': 4, 'dapat_ditinjau_untuk_perhitungan': 3}**.
  - `dapat_digunakan_untuk_katalog`: 8 resep C (tidak ada ambiguitas/nanas/karantina gizi, tetapi tetap draft rekonstruksi).
  - `dapat_ditinjau_untuk_perhitungan`: 3 resep B (K03, K04, N01) — bukan untuk perhitungan final; basis porsi NHR.
  - `dapat_digunakan_untuk_perhitungan_setelah_verifikasi`: 4 resep yang berubah namun masih D karena bahan ambigu (H34/H36/H37: BP0030; S02: BP0037).
  - `belum_boleh_digunakan_untuk_perhitungan_final`: 105 resep D lainnya.
- Lima dimensi terpisah ada di `RECIPE_QUARANTINE_REASSESSMENT_FINAL.csv`: recipe source, recipe quantity, ingredient identity, ingredient nutrition, cooking yield. Tidak ada promosi verified.

## 11. Daftar koreksi yang direkomendasikan
Terlengkap di `RECIPE_REVIEW_CHANGELOG.csv` (17 catatan); ringkasan utama:
1. **Basis satu porsi belum terbukti** → tandai 9 komponen/7 resep NHR, jaga konflik, jangan klaim final; putuskan basis dataset (per porsi/per batch/tambah metadata).
2. **S02** naik bukti dari snippet ke `FULL_PAGE_VERIFIED` (halaman Cookpad terakses penuh).
3. **N17** dan **B07** perbaiki klaim porsi; **H21/H38** reklasifikasi sebagai yield count buah/patty; **H28** dokumen resmi, 150 g adalah ukuran produk per porsi.
4. **H18** adalah halaman pencarian Cookpad → bukti incomplete, match WEAK; **S20** sumber sayur bobor bukan tumis labu siam → WEAK.
5. **10 URL tidak dapat diakses** dan **11 halaman tidak lengkap** dicatat; match diturunkan maksimal PARTIAL_MATCH.
6. **19 menu** diturunkan ke WEAK_MATCH (14 buah B01–B14, 2 susu UHT M01/M02, K09, H18, S20); H08 naik ke STRONG_MATCH.
7. **S03** konflik komponen dataset (tanpa daun katuk) vs sumber daun katuk → perlu review pemetaan bahan.
8. **Yield** tetap unknown untuk semua; jangan isi dengan ukuran per buah/patty atau 150 g produk.
9. **Quarantine final** B3/C8/D109; isolasi lima dimensi.

## 12. Daftar bukti yang masih kurang
- 10 URL tidak dapat diakses: B10, H05, H07, H33, H35, K05, K09, N19, S11, S22.
- 11 halaman tidak lengkap: B15, H03, H06, H09, H12, H16, H18, H29, N12, N18, S29.
- 19 menu dengan match WEAK_MATCH (termasuk sumber olahan alternatif buah/susu, K09, H18, S20); perlu sumber yang sesuai atau pernyataan menu tidak memerlukan resep.
- Semua 120 menu: yield memasak, berat hasil masak, berat per porsi, dan cooking yield tidak tersedia; belum ada sumber primer/pemerintah.
- 7 menu yang diubah: bukti basis satu porsi dataset tidak ada.
- 11 ID bahan ambigu 5B.3.2, duplikasi Nanas BP0045/BP0070, 29 bahan karantina gizi 5B.3.3, density BP0032/BP0073, satuan/retensi minyak BP0033.
- Rincian per menu di `RECIPE_SOURCE_EVIDENCE_GAP.csv`.

## 13. Bukti integritas file dan database
- Seluruh file `DatasetV2/`, `Dataset/`, output Stage 5B.3.2/5B.3.3/5B.3.4/5B.3.5, dan database development identik sebelum/sesudah: **True**.
- `04_resep_bahan.csv` SHA256 = `978b9b78d3cfa533f3a85fdd20614d90622abe93f5dc66a5a09674e6b879fcdb`; `RECIPE_DATASET_SNAPSHOT.csv` byte-identik: True.
- `~/.nutrivillage/nv_demo.db` SHA256 = `de3147587c61250a1160780e903286f3a93d2d0a36c3a024e56b93e24b87447f`; MD5 = `b7317468cf7db8eec9ce378eace08bab`; tidak berubah.
- 120 id_resep, 120 id_hidangan, 625 baris, 45 id_bahan, FK valid=True; tidak ada resep/baris dihapus.
- S35 tidak ditimpa; tidak ada perubahan schema/ORM/migration/backend/recommender/frontend/dependency/config. 12 file output baru di `Dokument/REVIEW_5B351_RECIPE_VERIFICATION/`.

## 14. Status kelulusan
**Status akhir: LULUS DENGAN CATATAN** — pemeriksaan sistematis 120 menu selesai; dari 109 URL unik yang dapat diakses, 97 URL halaman penuh untuk 98 menu (B03/B04 berbagi URL), 1 URL dokumen resmi (H28), dan 11 URL halaman tidak lengkap, serta 10 URL tidak dapat diakses; seluruh 9 perubahan/7 resep terbukti benar secara aritmetika dan sumbernya nyata, tetapi **basis satu porsi dataset belum terbukti** sehingga seluruh perubahan kuantitas berstatus NEEDS_HUMAN_REVIEW; 38 baris metode didukung sumber; 75 klaim porsi diaudit (66 terkonfirmasi halaman/dokumen, 8 snippet-only/belum terkonfirmasi, 1 bukan klaim porsi); 0 cooking yield terverifikasi. Tidak ditemukan sumber/angka/metode yang dikarang, tidak ada konversi aritmetika yang salah, dan tidak ada pelanggaran integritas file/database.

**STOP — Stage 5B.3.5.1 selesai. Tidak memulai Stage 5B.3.6 dan tidak mengintegrasikan data ke database.**
