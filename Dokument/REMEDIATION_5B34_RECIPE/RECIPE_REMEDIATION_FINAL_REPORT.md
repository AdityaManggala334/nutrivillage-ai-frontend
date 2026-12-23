# Laporan Akhir Remediasi Resep & Komponen — Stage 5B.3.4

Tanggal: 2026-12-19T17:00:08  
Folder output: `Dokument/REMEDIATION_5B34_RECIPE/`

## 1. Executive Summary

Audit read-only dan remediasi konservatif terhadap seluruh **120 resep** dan **625 baris komponen** DatasetV2 FINAL_UJI selesai. Dataset aktual hanya memiliki satu file gabungan `04_resep_bahan.csv` (bukan `04_resep.csv` + `04_resep_komponen.csv`); output komponen `04_resep_komponen_remediated.csv` adalah salinan byte-identik, sedangkan `04_resep_remediated.csv` adalah view header resep terderivasi 120 baris yang didokumentasikan.

**Tidak ada perubahan nilai kuantitas, berat, ID, relasi, metode, sumber, atau status pada data komponen asli.** Semua resep adalah draft/rekonstruksi internal tanpa sumber primer, tanpa data yield memasak, jumlah porsi, berat per porsi, atau density; 40 baris ml tidak memiliki berat; 77 baris minyak memiliki retensi/satuan belum jelas. Klasifikasi: **A=0, B=0, C=8, D=112** (D karena minimal satu bahan dalam karantina Stage 5B.3.3). 11 identitas ambigu ditandai, BP0045/BP0070 tetap dua ID terpisah, tidak ada resep dihapus/digabung. File asli dan database development tidak berubah.

## 2. Baseline Jumlah Resep dan Komponen

- File sumber aktual: `DatasetV2/NutriVillage_AI_Dataset_FINAL_UJI/04_resep_bahan.csv` — 625 baris, 12 kolom: `id_resep, id_hidangan, id_bahan, jumlah_bahan, satuan, berat_kotor_g, berat_bersih_g, metode_persiapan, metode_pengolahan, sumber_resep, status_resep, catatan`.
- Tidak ada file `04_resep.csv` atau `04_resep_komponen.csv` di DatasetV2 aktual; dokumentasi ini mencatat perbedaan nama dan menggunakan file aktual.
- Baseline: **120 id_resep unik, 120 id_hidangan unik, 45 id_bahan unik, 625 baris**.
- Seluruh 120 menu `01_master_hidangan.csv` memiliki resep; 1–9 komponen per resep; 18 resep 1 komponen; tidak ada pasangan `(id_resep,id_bahan)` duplikat; semua FK valid.
- Snapshot: `04_resep_komponen_snapshot.csv` (byte-identik); `04_resep_snapshot.csv` (view header 120 baris sebelum remediasi).
- Hash `04_resep_bahan.csv` sebelum = sesudah = `978b9b78d3cfa533f3a85fdd20614d90622abe93f5dc66a5a09674e6b879fcdb`.

## 3. Jumlah Resep Berdasarkan Status Kualitas

| Kelas | Jumlah | Keterangan |
|---|---:|---|
| A. Siap ditinjau untuk perhitungan | 0 | Tidak ada; semua resep draft tanpa sumber primer/yield/porsi |
| B. Siap dengan catatan | 0 | Tidak ada |
| C. Draft / rekonstruksi | 8 | Draft dengan komponen di luar karantina 5B.3.3 |
| D. Karantina | 112 | Minimal satu komponen memakai bahan karantina 5B.3.3 (identitas/kondisi/volume/minyak) |

- 8 resep C: R_B02 Pisang Raja / Kepok / Ambon, R_B04 Semangka Merah / Kuning, R_B11 Jeruk Siam / Jeruk Keprok, R_K07 Nasi Bakar Kemangi, R_M01 Susu UHT Putih Plain (125 ml), R_M02 Susu UHT Putih Plain (200 ml), R_M03 Susu Sapi Pasteurisasi Tawar, R_M04 Susu Kedelai Murni Rendah Gula.
- 112 resep D tercatat di `RECIPE_QUARANTINE_REGISTER.csv` bersama 250 baris komponen terdampak.
- Tidak ada resep yang dipromosikan menjadi verified/resmi; klasifikasi adalah kualitas dataset, bukan kelayakan medis/keamanan pangan.

## 4. Jumlah Komponen yang Diaudit

**625/625 baris komponen** diaudit per baris pada:
- `RECIPE_IDENTITY_AUDIT.csv` (625)
- `RECIPE_QUANTITY_UNIT_AUDIT.csv` (625)
- `RECIPE_GROSS_NET_BDD_AUDIT.csv` (625)
- `RECIPE_COOKED_YIELD_PORTION_AUDIT.csv` (625)
- `RECIPE_METHOD_SOURCE_AUDIT.csv` (625)
- `RECIPE_OIL_ADDITIONAL_INGREDIENT_AUDIT.csv` (625)
- `RECIPE_QUARANTINE_REGISTER.csv` (362 = 112 resep + 250 komponen)

Semua baris audit memuat `id_resep`, `id_hidangan`, dan `id_bahan` yang relevan.

## 5. Distribusi Satuan

- `g`: **585** baris (93,6%).
- `ml`: **40** baris (6,4%) — BP0073 Air 34 baris, BP0032 Santan dengan air 6 baris.
- Tidak ada satuan `kg`, `liter`, butir, buah, sendok, ikat, batang, siung, potong, atau satuan rumah tangga lain.
- Semua `jumlah_bahan` positif. Untuk 585 baris g: `jumlah_bahan = berat_kotor_g = berat_bersih_g`; untuk 40 baris ml: `berat_kotor_g` dan `berat_bersih_g` kosong.
- BP0033 Minyak kelapa sawit: 77 baris komponen memakai satuan g, tetapi `satuan_dasar` master kosong dan kondisi unknown; dicatat pada audit kuantitas/minyak.

## 6. Temuan Kuantitas dan Identitas Bahan

- Semua 45 `id_bahan` yang dipakai memiliki pasangan valid di master; tidak ada ID bahan invalid atau penggantian ID.
- 11 identitas ambigu Stage 5B.3.2 ditandai: BP0030, BP0034, BP0037, BP0040, BP0042, BP0046, BP0050, BP0052, BP0059, BP0062, BP0066; **16 resep** memakai bahan ambigu (terutama BP0030 7 resep, BP0037 5, BP0040 3, BP0050 1, BP0052 2).
- BP0045/BP0070 Nanas tetap dua ID terpisah; BP0045 dipakai 13 resep, BP0070 0 resep V2; tidak digabung/ubah FK; komposisi gizi keduanya identik di 03 tetapi belum dianggap identik tanpa verifikasi.
- 112/120 resep memakai minimal satu bahan dalam `NUTRITION_QUARANTINE_REGISTER.csv` Stage 5B.3.3 (29 bahan: 11 ambigu, 2 Nanas, 27 kondisi unknown/termasuk volume).
- 40 baris ml tidak dapat dikonversi ke gram tanpa density; tidak ada konversi `1 ml = 1 g` yang dilakukan.
- BP0033 minyak: satuan_dasar master kosong, kondisi `belum_diketahui`, retensi/penyerapan minyak tidak diketahui.

## 7. Temuan BDD dan Berat Kotor/Bersih

- 585 baris g tidak memiliki label eksplisit apakah `jumlah_bahan` adalah berat kotor atau berat bersih; nilai disamakan dengan `berat_kotor_g` dan `berat_bersih_g` tanpa perhitungan BDD.
- 40 baris ml tidak memiliki berat; tidak dapat diterapkan BDD.
- BDD 03 tidak diubah: 45 bahan ber-BDD 100 belum terbukti terukur, 1 bahan (BP0012) BDD kosong, 27 nilai lain belum terverifikasi per bahan.
- Risiko per komponen dicatat di `RECIPE_GROSS_NET_BDD_AUDIT.csv`:
  - BDD kosong (BP0012): tidak dapat dihitung, jangan diisi 100.
  - BDD non-100: risiko BDD ganda bila kuantitas berat bersih, atau tidak diterapkan bila kuantitas berat kotor — basis harus diverifikasi.
  - BDD 100: secara numerik sama tetapi tetap belum terbukti terukur; basis kotor/bersih belum eksplisit.
- Tidak ada BDD yang diubah/dihitung ganda pada tahap ini; formula biaya/BDD tidak disentuh.

## 8. Temuan Berat Hasil Masak dan Porsi

- Dataset 04 aktual tidak memiliki kolom `berat_hasil_masak_g`, `jumlah_porsi`, `berat_per_porsi_g`, atau `cooking_yield`.
- Untuk seluruh 120 resep: `jumlah_porsi = unknown`, `berat_hasil_masak_g = unknown`, `berat_per_porsi_g = unknown`; total berat bahan mentah tidak pernah disamakan dengan hasil masak.
- 40 baris ml tidak memiliki density sehingga total berat bersih mentah pun tidak lengkap untuk resep yang memuatnya.
- Tidak ada faktor susut/penguapan/penyerapan air/rendemen yang dikarang; tidak ada perubahan servings default menjadi fakta.
- `RECIPE_COOKED_YIELD_PORTION_AUDIT.csv` mencatat total jumlah bahan/berat bersih hanya untuk baris g yang tercatat, dengan label eksplisit `hanya_baris_g`, serta status ketidataan yield/porsi.

## 9. Temuan Metode Pengolahan

- Seluruh 625 baris: `metode_persiapan = "cuci/potong sesuai bahan"`, `metode_pengolahan = "sesuai nama hidangan; detail metode belum tervalidasi"`.
- Metode pengolahan generik dan tidak tervalidasi; tidak disimpulkan metode dari nama resep.
- Seluruh 625 baris `sumber_resep = "rekonstruksi internal berbasis nama hidangan/kategori; tanpa sumber resep primer"`, `status_resep = draft_recipe_estimasi_uji`; kelompok sumber: **rekonstruksi internal**, tanpa sumber primer/sekunder yang dapat diperiksa.
- Tidak ada faktor retensi gizi yang diterapkan; kondisi akhir bahan tidak tervalidasi.

## 10. Temuan Minyak dan Bahan Tambahan

- **BP0033 Minyak kelapa sawit:** 77 baris; jumlah dituangkan tercatat (g), tetapi jumlah terserap/tertinggal di wajan/retensi **unknown**; tidak diasumsikan 100% atau 0% terserap; satuan_dasar master kosong dan kondisi belum diketahui.
- **BP0073 Air:** 34 baris (ml; volume tanpa density).
- **BP0032 Santan dengan air:** 6 baris (ml; campuran air/santan, density tidak tersedia).
- **BP0056 Garam:** 90 baris (g; natrium berasal dari stoikiometri NaCl, bukan analisis lab).
- **BP0057 Gula pasir:** 2 baris; **BP0031 Gula aren:** 1 baris.
- **BP0030 Kecap:** 7 baris (jenis manis/asin belum diketahui).
- Kategori khusus: {'bahan_utama_lainnya': 219, 'air': 34, 'santan_dengan_air': 6, 'bumbu_rempah': 189, 'garam': 90, 'minyak_kelapa_sawit': 77, 'kecap': 7, 'gula': 3}.
- Biaya pada file 04 tidak memuat harga; status biaya dicatat bahwa biaya harus memakai jumlah bahan yang benar-benar digunakan, bukan harga kemasan, dan tidak diverifikasi di file 04. Tidak ada perubahan formula biaya.

## 11. Daftar Resep yang Dikarantina

- **112 resep D** dalam `RECIPE_QUARANTINE_REGISTER.csv` (daftar lengkap ID/resep/komponen/alasan ada di CSV): seluruh resep yang memakai minimal satu bahan karantina Stage 5B.3.3.
- **16 resep** dengan identitas bahan ambigu Stage 5B.3.2; **13 resep** dengan Nanas BP0045; **36 resep** dengan komponen volume ml (BP0032/BP0073); **77 baris minyak** BP0033; 250 baris komponen terdampak.
- **8 resep C** tidak memakai bahan karantina 5B.3.3 tetapi tetap draft/rekonstruksi dan tidak layak dianggap terverifikasi: R_B02 Pisang Raja / Kepok / Ambon, R_B04 Semangka Merah / Kuning, R_B11 Jeruk Siam / Jeruk Keprok, R_K07 Nasi Bakar Kemangi, R_M01 Susu UHT Putih Plain (125 ml), R_M02 Susu UHT Putih Plain (200 ml), R_M03 Susu Sapi Pasteurisasi Tawar, R_M04 Susu Kedelai Murni Rendah Gula.
- Tidak ada resep yang dihapus; karantina berarti tidak boleh dipakai untuk perhitungan gizi/biaya andal sampai verifikasi, bukan penghapusan katalog.

## 12. Daftar Resep yang Dapat Ditinjau untuk Perhitungan

**0 resep A/B.** Seluruh 120 resep adalah draft/rekonstruksi internal tanpa sumber resep primer, tanpa data yield memasak/jumlah porsi/berat per porsi, tanpa density untuk komponen ml, dan tanpa label basis berat kotor/bersih untuk komponen g. Tidak ada resep yang memenuhi kriteria "siap ditinjau untuk perhitungan" pada tahap ini. 8 resep C dapat ditinjau setelah sumber resep/metode/yield diverifikasi; 112 resep D memerlukan penyelesaian karantina terlebih dahulu.

## 13. Daftar Perubahan dan Alasannya

- **Tidak ada perubahan pada data sumber**: `04_resep_komponen_remediated.csv` byte-identik dengan `04_resep_bahan.csv` (625 baris, 12 kolom, ID/urutan sama).
- **Tidak ada perubahan nilai/kuantitas/berat/ID/sumber/metode/status_resep**; tidak ada imputasi, konversi ml ke g, perubahan BDD, perubahan servings, atau penghapusan resep.
- `04_resep_remediated.csv` dan `04_resep_snapshot.csv` adalah view header 120 baris terderivasi dari data aktual + `01_master_hidangan.csv`; field yang tidak tersedia diisi `unknown` (bukan angka karangan).
- `RECIPE_CHANGELOG.csv` mencatat satu ringkasan `tidak_ada_perubahan_data_resep` beserta alasan, sumber, hash, dan status draft; tidak ada perubahan tak berdasar.

## 14. Daftar Masalah yang Belum Terselesaikan

- Seluruh 120 resep belum memiliki sumber resep primer; metode pengolahan generik; kondisi akhir masakan tidak tervalidasi.
- Semua resep belum memiliki berat hasil masak, jumlah porsi, dan berat per porsi.
- 40 baris ml tanpa density; 77 baris minyak tanpa retensi/penyerapan; 585 baris g tanpa basis kotor/bersih eksplisit dan BDD belum tervalidasi.
- 11 identitas ambigu Stage 5B.3.2; BP0045/BP0070 Nanas belum diputuskan; 29 bahan karantina Stage 5B.3.3; 112 resep terdampak.
- BDD BP0012 kosong, 45 BDD 100 belum terbukti, 27 nilai BDD lain belum terverifikasi; gula/air/abu tidak tersedia di 03.
- BP0033 minyak satuan_dasar kosong; BP0032/BP0073 density tidak tersedia; tidak ada konversi volume yang dapat diverifikasi.
- Untuk 120 hidangan, 18 resep 1 komponen dan beberapa menu komponen bukan hidangan lengkap; klasifikasi tingkat hidangan belum terverifikasi.

## 15. Bukti Integritas File Asli

- `04_resep_bahan.csv` SHA256 sebelum = sesudah = `978b9b78d3cfa533f3a85fdd20614d90622abe93f5dc66a5a09674e6b879fcdb`.
- Seluruh file `DatasetV2/`, `Dataset/`, output Stage 5B.3.2/5B.3.3, dan database development memiliki hash identik sebelum/sesudah: **True**.
- `04_resep_komponen_snapshot.csv` byte-identik dengan `04_resep_bahan.csv`; `04_resep_komponen_remediated.csv` juga byte-identik (tidak ada perubahan data).
- Tidak ada penulisan ke file sumber, dataset lain, schema, model, importer, API, engine, recommender, frontend, dependensi, atau konfigurasi.

## 16. Bukti Database Tidak Berubah

- Database development `~/.nutrivillage/nv_demo.db` SHA256 sebelum = sesudah = `de3147587c61250a1160780e903286f3a93d2d0a36c3a024e56b93e24b87447f`; MD5 tetap `b7317468cf7db8eec9ce378eace08bab`.
- Tidak ada importer/backfill dijalankan; seluruh output hanya di folder `/home/amputra/Downloads/Project Nutrivillage AI/NEW/Dokument/REMEDIATION_5B34_RECIPE`.

## 17. Rekomendasi Tahap Berikutnya

1. Verifikasi manusia 11 identitas ambigu, BP0045/BP0070, dan 29 bahan karantina 5B.3.3 sebelum perhitungan gizi/biaya andal.
2. Kumpulkan/verifikasi sumber resep primer, metode pengolahan, kondisi akhir bahan, dan takaran rumah tangga.
3. Ukur yield memasak, jumlah porsi, berat per porsi, density BP0032/BP0073, satuan BP0033, dan retensi minyak; jangan mengisi angka tanpa pengukuran.
4. Tetapkan basis kuantitas kotor vs bersih dan verifikasi BDD; jangan menerapkan BDD dua kali.
5. Jangan mengimpor/menimpa DatasetV2 atau DB pada tahap ini; tunggu persetujuan eksplisit untuk Stage 5B.3.5.

**Status akhir: LULUS DENGAN CATATAN** — seluruh 120 resep dan 625 komponen diaudit, ID/relasi/struktur tetap, tidak ada nilai/kuantitas/berat/yield/porsi yang dikarang atau diubah, bahan ambigu/karantina ditandai, BP0045/BP0070 tetap terpisah, file asli dan database tidak berubah; sumber resep primer, yield/porsi, density, retensi minyak, dan BDD masih memerlukan verifikasi manusia/pengukuran.

STOP setelah Stage 5B.3.4; jangan mulai Stage 5B.3.5 atau mengubah sistem tanpa persetujuan eksplisit.
