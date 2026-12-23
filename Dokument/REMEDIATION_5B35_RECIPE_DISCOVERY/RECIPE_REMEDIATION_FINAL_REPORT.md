# Laporan Akhir Stage 5B.3.5 — Recipe Data Discovery & Evidence-Based Remediation

Tanggal: 2026-12-19T17:53:50  
Folder output: `Dokument/REMEDIATION_5B35_RECIPE_DISCOVERY/`

## 1. Jumlah Menu yang Dicari Sumbernya

Seluruh **120/120 menu** memiliki baris pencarian di `RECIPE_SOURCE_DISCOVERY.csv`; 120 menu ditandai `search_performed=ya` berdasarkan hasil pencarian web yang tercatat. Pencarian memakai `websearch` untuk nama hidangan + bahan/porsi; 6 sumber yang dipakai untuk remediasi diperiksa ulang dengan `webfetch` pada halaman lengkap, sedangkan 1 sumber (S02) hanya tersedia sebagai snippet pencarian yang tercatat. Tidak ada URL/tanggal/kuantitas yang dikarang.

## 2. Jumlah Menu dengan EXACT_MATCH, STRONG_MATCH, PARTIAL_MATCH, WEAK_MATCH, NO_MATCH

Distribusi match category (lihat `RECIPE_SOURCE_MATCHING_AUDIT.csv`):
- EXACT_MATCH: 62
- STRONG_MATCH: 30
- PARTIAL_MATCH: 28
- WEAK_MATCH: 0
- NO_MATCH: 0

Distribusi status penemuan: {'ALTERNATIVE_SOURCE': 19, 'PARTIAL_MATCH': 13, 'MATCHED': 88}. Sumber sekunder/blog hanya dipakai sebagai kandidat; tidak ada yang diangkat menjadi VERIFIED tanpa sumber primer dan verifikasi manusia.

## 3. Jumlah Sumber yang Ditemukan dan Benar-benar Dapat Diperiksa

- Sumber unik tercatat di `RECIPE_SOURCE_BIBLIOGRAPHY.csv`/`RECIPE_SOURCE_BIBLIOGRAPHY.md`: **119** URL unik.
- Sumber yang benar-benar diperiksa dan dipakai untuk remediasi kuantitas/metode: **7** URL, terdiri atas **6** halaman yang difetch lengkap dan **1** sumber yang buktinya snippet pencarian (lihat `RECIPE_REMEDIATION_CHANGELOG.csv` dan bibliografi).
- Sumber lain hanya diperiksa pada tingkat snippet hasil pencarian; statusnya `UNVERIFIED` dan tidak dipakai mengubah nilai. Detail metode pemeriksaan ada di bibliografi (`snippet_hasil_pencarian` vs `halaman_difetch`).
- Tidak ada klaim akses sumber yang gagal/tidak tersedia.

## 4. Jumlah Komponen yang Berhasil Diverifikasi

- Total komponen diaudit: **625**.
- Komponen dengan bukti sumber yang diperiksa dan status `REVIEWED_HALAMAN` (bukti halaman difetch; bukan verified): **8**.
- Komponen dengan bukti `REVIEWED_SNIPPET` (snippet pencarian, halaman belum difetch): **1**.
- Komponen dalam resep yang sumbernya diperiksa tetapi komponennya tidak diubah (`REVIEWED_SEBAGIAN`): **29**.
- Komponen dengan sumber ditemukan tetapi belum diverifikasi/diterapkan (`UNVERIFIED`): **587**; tanpa sumber memadai (`UNKNOWN`): **0**.
- Komponen yang benar-benar diverifikasi sebagai `VERIFIED`: **0** (belum ada sumber primer + verifikasi manusia yang memadai).
- Komponen dengan data lama dipertahankan: **616**.
- Rincian per komponen ada di `RECIPE_COMPONENT_EVIDENCE.csv`.

## 5. Jumlah Kuantitas yang Berhasil Diperbaiki

- Komponen dengan kuantitas/berat berubah: **9** dari 625 baris; total entri changelog: **135**.
- Semua perubahan kuantitas memiliki sumber URL, nilai sumber asli, faktor konversi ke satu porsi, dan dasar konversi (lihat `RECIPE_QUANTITY_REMEDIATION.csv`).
- Tidak ada perubahan satuan ml menjadi gram; tidak ada BDD ganda; tidak ada kuantitas nol/negatif.

## 6. Jumlah Metode Memasak yang Berhasil Diverifikasi

- Baris komponen dengan metode berubah dari generik ke metode spesifik berdasarkan sumber: **38** (lihat `RECIPE_METHOD_REMEDIATION.csv`).
- Resep dengan sumber dan metode diperiksa: **7**.
- Metode diambil dari halaman sumber yang isinya diperiksa (6 resep) atau snippet sumber yang tercatat (1 resep, S02); tidak disimpulkan dari nama resep.

## 7. Jumlah Yield dan Porsi yang Berhasil Ditemukan

- Data jumlah porsi/informasi penyajian dari sumber yang tercatat: **75** resep (lihat `RECIPE_YIELD_PORTION_DISCOVERY.csv`); **7** di antaranya berasal dari halaman/snippet yang dipakai untuk konversi kuantitas ke basis 1 porsi, sisanya masih `UNVERIFIED_SNIPPET` dan tidak dipakai mengubah nilai.
- Berat hasil masak per batch, berat per porsi, dan cooking yield terukur: **0**; semua yang tidak tersedia tetap `unknown` dan tidak dikarang.
- Jumlah porsi hanya dipakai untuk mengonversi kuantitas sumber ke basis satu porsi jika sumber menyatakan jumlah porsi dan kuantitas dengan jelas; nilai asli dan hasil konversi disimpan.

## 8. Jumlah Perubahan Data beserta Alasan

- Nilai/kuantitas/berat berubah pada **9** komponen dalam **7** resep.
- Metode berubah pada **38** baris komponen.
- Resep dengan perubahan tercatat: **R_H34 (REVIEWED_HALAMAN), R_H36 (REVIEWED_HALAMAN), R_H37 (REVIEWED_HALAMAN), R_K03 (REVIEWED_HALAMAN), R_K04 (REVIEWED_HALAMAN), R_N01 (REVIEWED_HALAMAN), R_S02 (REVIEWED_SNIPPET)**. Rincian perubahan kuantitas: 9 komponen; perubahan metode: 38 baris; `catatan` provenance ditambahkan tanpa menghapus catatan asli; `status_resep` asli `draft_recipe_estimasi_uji` tidak diubah menjadi verified.
- Resep yang berubah kelas kualitas (hanya yang bukti halaman difetch lengkap dan tanpa bahan ambigu/duplikasi): **3** resep, yaitu yang naik ke `B_siap_dengan_catatan`. Resep lain yang sumbernya diperiksa tetapi masih memakai bahan ambigu (mis. BP0030 kecap, BP0037 jagung muda) tetap `D_karantina` meskipun `recipe_source_status`-nya reviewed; status bahan/gizi tidak ditimpa.
- Tidak ada perubahan ID resep/bahan, jumlah baris, atau relasi; snapshot asli byte-identik.

Contoh perubahan konkret:
- **R_H34 / H34 Semur Daging Sapi Kentang** — Resep Semur Daging Sapi dan Kentang, Olahan Idul Adha yang Lezat (detikFood - Yenny Mustika Sari), URL https://food.detik.com/daging/d-8505178/resep-semur-daging-sapi-dan-kentang-olahan-idul-adha-yang-lezat, status REVIEWED_HALAMAN; kuantitas: BP0010 jumlah_bahan 90.0→166.67; berat_kotor_g: BP0010: 90.0→166.67; metode: `tumis bumbu halus hingga wangi dan matang, masukkan daging dan masak hingga berubah warna; masukkan kentang; tuang air, tambahkan kecap manis, cengkih, dan daun salam; aduk rata dan masak api kecil hingga bumbu meresap s`; dasar: Sumber cocok identitas hidangan dan daging sapi; 500 g/3 porsi = 166.67 g per porsi menggantikan 90 g. Komponen lain tidak diubah karena satuan sumber berbeda (sdm, sdt, butir, buah, cm, ml) atau identitas bahan ambigu (BP0030 kecap).
- **R_H36 / H36 Beef Teriyaki** — Resep Beef Teriyaki dan Sayuran ala Restoran yang Praktis Enak (detikFood - Odilia Winneke Setiawati), URL https://food.detik.com/daging/d-7848315/resep-beef-teriyaki-dan-sayuran-ala-restoran-yang-praktis-enak, status REVIEWED_HALAMAN; kuantitas: BP0010 jumlah_bahan 90.0→62.5; berat_kotor_g: BP0010: 90.0→62.5; metode: `panaskan minyak, tumis bawang bombay hingga layu dan kecokelatan; masukkan daging berbumbu, aduk hingga kaku dan berubah warna; tambahkan sedikit air, masak hingga kuah susut; tumis sayuran terpisah dengan bawang, sawi p`; dasar: Sumber cocok identitas hidangan dan daging sapi; 250 g/4 porsi = 62.5 g per porsi menggantikan 90 g. Bahan lain tidak diubah karena satuan sumber sdm/sdt/ml/butir/siung atau berbeda jenis (shoyu vs kecap ambigu).
- **R_H37 / H37 Beef Bulgogi** — 12 Resep Bulgogi Simpel, Sajian Nikmat ala Korea Selatan (Orami (artikel kumpulan; penulis tidak tercantum)), URL https://www.orami.co.id/magazine/resep-bulgogi, status REVIEWED_HALAMAN; kuantitas: BP0010 jumlah_bahan 90.0→125.0; berat_kotor_g: BP0010: 90.0→125.0; metode: `masak daging berbumbu di grill pan anti lengket api sedang sambil dibolak-balik hingga berubah warna; masukkan bawang bombay dan wortel, masak hingga matang; sajikan dengan taburan daun bawang dan wijen`; dasar: Sumber cocok identitas hidangan dan daging sapi; 500 g/4 porsi = 125 g per porsi menggantikan 90 g. Bumbu sumber memakai kecap asin, gula, madu, minyak wijen, bawang bombay, wortel dengan satuan sdm/siung/buah yang tidak dikonversi tanpa asumsi.
- **R_K03 / K03 Nasi Jagung Campur** — Nasi Jagung (Primarasa (buku Primarasa Rijsttafel Indonesia 2017: Nasi)), URL https://primarasa.co.id/resep/nasi-jagung, status REVIEWED_HALAMAN; kuantitas: BP0002 jumlah_bahan 50.0→25.0, BP0001 jumlah_bahan 30.0→75.0, BP0073 jumlah_bahan 130.0→150.0; berat_kotor_g: BP0001: 30.0→75.0, BP0002: 50.0→25.0, BP0073: tetap; metode: `campur beras jagung dan beras, masak dalam air hingga menjadi aron; bubuhkan garam; angkat; kukus aronan dalam dandang 30 menit hingga matang`; dasar: Sumber cocok identitas dan bahan utama (beras jagung, beras, air) dengan takaran per 4 porsi; kuantitas dikonversi ke basis 1 porsi. Garam sumber tidak ada barisnya di dataset dan tidak ditambahkan.
- **R_K04 / K04 Nasi Uduk Gurih** — Resep Nasi Uduk Gurih dan Pulen Bisa Dibuat Sendiri di Rumah - detikFood (detikFood - Lusiana Mustinda), URL https://food.detik.com/info-kuliner/d-5479435/resep-nasi-uduk-gurih-dan-pulen-bisa-dibuat-sendiri-di-rumah, status REVIEWED_HALAMAN; kuantitas: BP0032 jumlah_bahan 35.0→50.0; berat_kotor_g: BP0032: tetap; metode: `masukkan beras, daun salam, lengkuas, santan, garam, dan air ke panci; masak di atas api sedang hingga air habis sambil sesekali diaduk; pindahkan ke dandang dan kukus hingga matang`; dasar: Sumber cocok identitas hidangan; beras 300 g/4 = 75 g sama dengan nilai lama; santan 200 ml/4 = 50 ml menggantikan 35 ml. Komponen lain tidak diubah karena satuan/hitungan sumber (lembar, cm, sdt) atau berbeda dari daftar bahan dataset.
- **R_N01 / N01 Tempe Mendoan** — Resep Tempe Mendoan yang Gurih Renyah, Favorit Buat Camilan! (detikFood - Yenny Mustika Sari), URL https://food.detik.com/tahu-dan-tempe/d-8117735/resep-tempe-mendoan-yang-gurih-renyah-favorit-buat-camilan, status REVIEWED_HALAMAN; kuantitas: BP0005 jumlah_bahan 10.0→31.25; berat_kotor_g: BP0005: 10.0→31.25; metode: `aduk semua bahan adonan dan bumbu hingga rata, tuang air sedikit demi sedikit hingga kekentalan yang diinginkan; celup irisan tempe ke adonan hingga rata; goreng dalam minyak panas hingga matang atau setengah matang; ang`; dasar: Sumber cocok identitas hidangan dan tepung terigu; 125 g/4 porsi = 31.25 g per porsi menggantikan 10 g. Komponen lain tidak diubah karena satuan sumber (papan, siung, sdt, sdm, ml) atau berat tidak tersedia.
- **R_S02 / S02 Sayur Bening Bayam Jagung** — Resep Sayur Bening Bayam Jagung oleh Zeita (Zeita (Cookpad)), URL https://cookpad.com/id/resep/24811858, status REVIEWED_SNIPPET; kuantitas: BP0073 jumlah_bahan 100.0→250.0; berat_kotor_g: BP0073: tetap; metode: `didihkan air; masukkan jagung, bawang putih, bawang merah, gula, garam, kaldu jamur; masak hingga jagung matang; masukkan bayam ±2 menit; sajikan`; dasar: Sumber cocok identitas hidangan dan air; 750 ml/3 porsi = 250 ml per porsi menggantikan 100 ml. Bukti snippet, belum dibuka halamannya; jagung sumber adalah jagung manis sedangkan dataset memakai BP0037 jagung muda yang ambigu.

## 9. Jumlah Resep yang Statusnya Berubah

- Klasifikasi kualitas resep baru (`RECIPE_QUARANTINE_REASSESSMENT.csv`): **{'D_karantina': 109, 'C_draft_rekonstruksi': 8, 'B_siap_dengan_catatan': 3}** dibanding lama 5B.3.4 **{'D_karantina': 112, 'C_draft_rekonstruksi': 8}**.
- Status dipisah menjadi `recipe_source_status`, `ingredient_identity_status`, `ingredient_nutrition_status`, `recipe_quantity_status`, `cooking_yield_status`; resep dengan sumber sekunder reviewed tidak otomatis dianggap verified, dan status gizi bahan yang belum terverifikasi tidak otomatis membatalkan validitas sumber resep.
- Resep yang berubah status ke `B_siap_dengan_catatan`: **3** (hanya yang sumber/kuantitasnya benar-benar diperiksa); sisanya tetap C/D dengan catatan.

## 10. Daftar Masalah yang Belum Terselesaikan

- Sebagian besar 120 menu belum memiliki sumber primer/ilmiah yang terverifikasi; daftar lengkap di `RECIPE_SOURCE_GAP_REGISTER.csv`.
- Bahan ambigu Stage 5B.3.2 (11 ID) dan duplikasi Nanas BP0045/BP0070 tetap belum diputuskan; tidak ada ID/FK diubah.
- 29 bahan karantina Stage 5B.3.3, kondisi unknown, BDD 100 belum terbukti/BP0012 kosong, density BP0032/BP0073, satuan BP0033 belum terselesaikan.
- Yield memasak, jumlah porsi faktual, berat per porsi, dan retensi minyak belum terukur; semua `unknown` bila tidak ada sumber.
- Sebagian besar sumber hanya snippet pencarian, bukan halaman lengkap; hanya 1 sumber snippet (S02) yang dipakai untuk mengubah nilai dengan status `REVIEWED_SNIPPET`, sumber snippet lain tidak dipakai mengubah nilai.
- Tidak ada perubahan formula biaya/SAW/Andil/GGL/gizi; data resep pasca-remediasi masih memerlukan review manusia & pengukuran dapur.

## 11. Bukti Integritas File Asli dan Database

- `04_resep_bahan.csv` SHA256 sebelum = sesudah = `978b9b78d3cfa533f3a85fdd20614d90622abe93f5dc66a5a09674e6b879fcdb`.
- Seluruh file `DatasetV2/`, `Dataset/`, output Stage 5B.3.2/5B.3.3/5B.3.4, dan database development memiliki hash identik sebelum/sesudah: **True**.
- `RECIPE_DATASET_SNAPSHOT.csv` byte-identik dengan file asli.
- `04_resep_bahan_remediated.csv`: 625 baris, 12 kolom, 120 id_resep, 45 id_bahan, FK valid=True, pasangan duplikat=0, kuantitas nonpositif=0.
- Database development `~/.nutrivillage/nv_demo.db` SHA256 = `de3147587c61250a1160780e903286f3a93d2d0a36c3a024e56b93e24b87447f`; MD5 tetap `b7317468cf7db8eec9ce378eace08bab`.
- Tidak ada perubahan pada file sumber, database, schema/model, importer, API, engine, recommender, frontend, dependensi, atau konfigurasi.

## 12. Status Kelulusan dan Rekomendasi Berikutnya

**Status akhir: LULUS DENGAN CATATAN** — pencarian sistematis untuk 120 menu dilakukan, sumber yang ditemukan memiliki provenance, 7 resep diperbarui sebagian berdasarkan bukti yang diperiksa (6 halaman difetch + 1 snippet) dan tercatat di changelog/evidence; mayoritas menu masih memerlukan sumber primer/verifikasi manusia, dan tidak ada pelanggaran integritas data.

Rekomendasi:
1. Verifikasi manusia atas sumber sekunder yang dipakai dan 11 identitas ambigu/duplikasi Nanas.
2. Lanjutkan pencarian sumber primer/pemerintah untuk menu yang `NO_SOURCE_FOUND`/`WEAK_MATCH`/`PARTIAL_MATCH`.
3. Ukur yield memasak, jumlah porsi, berat per porsi, density, dan retensi minyak; jangan mengisi `unknown` tanpa bukti.
4. Jangan mengimpor/menimpa DatasetV2 atau database; jangan memulai Stage 5B.3.6 sebelum persetujuan eksplisit.

STOP setelah Stage 5B.3.5.
