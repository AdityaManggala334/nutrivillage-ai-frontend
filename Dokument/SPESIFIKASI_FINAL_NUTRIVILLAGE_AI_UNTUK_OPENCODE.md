# Spesifikasi Produk dan Data NutriVillage AI

## Dokumen acuan implementasi untuk OpenCode

**Tujuan dokumen:** menjelaskan keputusan produk, aturan bisnis,
struktur data, perhitungan biaya dan gizi, mekanisme rekomendasi, serta
aturan import CSV yang harus diikuti ketika memperbaiki website
NutriVillage AI.

**Status dokumen:** spesifikasi implementasi dan pengujian. Dokumen ini
bukan bukti bahwa seluruh dataset saat ini telah tervalidasi secara
ilmiah atau operasional.

------------------------------------------------------------------------

# 1. Konteks dan tujuan produk

NutriVillage AI adalah sistem rekomendasi hidangan bergizi dan
terjangkau dengan mempertimbangkan: - kandungan gizi; - anggaran
pengguna atau biaya penyediaan makanan; - bahan pangan lokal; -
ketersediaan bahan berdasarkan waktu/musim.

Sistem ditujukan untuk dua kelompok pengguna:

1.  **Masyarakat/rumah tangga**, termasuk keluarga dan anak kos:
    membutuhkan rekomendasi makanan yang sesuai anggaran, kebutuhan
    gizi, usia anggota keluarga, preferensi, dan pantangan.
2.  **Petugas/pengelola SPPG**: membutuhkan informasi komposisi bahan,
    gramasi, jumlah porsi, nilai gizi, biaya bahan, serta informasi
    pengadaan.

Jangan menganggap kebutuhan kedua kelompok selalu sama. UI dan parameter
rekomendasi dapat berbeda, tetapi keduanya harus menggunakan sumber data
dan aturan perhitungan yang konsisten.

## 1.1 Katalog 120 hidangan

Pertahankan seluruh **120 hidangan** yang sudah ada di Dataset V2.
Jangan menghapus menu hanya karena resep atau datanya belum lengkap.

Katalog 120 hidangan saat ini adalah **katalog komponen hidangan**,
bukan 120 paket makan lengkap. Kategori yang digunakan: -
karbohidrat/pokok: 12; - lauk hewani: 38; - lauk nabati: 20; - sayuran:
30; - buah: 15; - susu: 5.

Sistem harus membedakan rekomendasi satu komponen dengan rekomendasi
satu paket makan. Contoh: telur rebus dapat menjadi komponen lauk
hewani, tetapi jangan menyatakan telur saja sebagai satu paket makan
siang lengkap atau mengklaim telah memenuhi kebutuhan gizi satu kali
makan.

Pengembangan paket makan dapat dilakukan dengan mengombinasikan beberapa
komponen dari kategori yang sesuai. Jangan memaksakan fitur paket
lengkap jika data dan aturan kombinasinya belum tersedia.

------------------------------------------------------------------------

# 2. Prinsip yang tidak boleh dilanggar

1.  Jangan mengarang resep, gramasi, nilai gizi, harga, BDD, rendemen,
    densitas, tingkat penyerapan minyak, status lokal, musim, atau
    sumber.
2.  Data yang belum diketahui harus disimpan sebagai `unknown`,
    `not_available`, atau status sejenis; jangan menggantinya dengan
    angka nol.
3.  Angka nol hanya boleh digunakan jika nilai tersebut memang
    benar-benar nol dan didukung data.
4.  Bedakan data `verified`, `reviewed`, `estimated`, `unverified`, dan
    `unknown`. Jangan mengubah semua data menjadi `approved` hanya
    karena berhasil diimpor.
5.  Semua angka penting harus dapat ditelusuri ke sumber, tanggal,
    wilayah, basis satuan, dan status verifikasi.
6.  Jangan menghitung BDD dua kali.
7.  Jangan menyamakan berat bahan mentah dengan berat hidangan setelah
    dimasak.
8.  Jangan membebankan harga satu kemasan penuh untuk resep yang hanya
    memakai sebagian isinya.
9.  Jangan menggunakan harga, nilai gizi, atau ketersediaan dari wilayah
    lain seolah-olah merupakan data Kabupaten Madiun.
10. LLM hanya boleh membantu menjelaskan hasil dan menyusun narasi. LLM
    bukan sumber kebenaran, bukan kalkulator utama, dan bukan penentu
    skor/ranking rekomendasi.
11. Semua kalkulasi utama harus deterministik, dapat diuji, dan dapat
    direproduksi oleh backend.
12. Pertahankan 120 ID hidangan yang ada. Jangan menebak pemetaan ID
    lama M/K ke ID katalog baru.

------------------------------------------------------------------------

# 3. Aturan berat, BDD, resep, dan hasil pengolahan

Ini merupakan keputusan yang telah disepakati:

-   **Takaran resep menggunakan berat bersih bahan sebelum dimasak**
    (net edible weight).
-   **Berat porsi berarti berat hidangan setelah selesai dimasak**
    (cooked serving weight).
-   Berat bahan mentah tidak boleh langsung dianggap sama dengan berat
    hasil masak.

Sistem perlu membedakan sekurang-kurangnya:

  -----------------------------------------------------------------------
  Konsep                              Makna
  ----------------------------------- -----------------------------------
  Berat kotor                         Berat bahan sebelum
                                      dibersihkan/dibuang bagian yang
                                      tidak dimakan

  Berat bersih                        Berat bagian bahan yang digunakan
                                      dalam resep, sebelum dimasak

  Berat hasil masak                   Berat keseluruhan hidangan setelah
                                      proses memasak

  Jumlah porsi                        Banyaknya porsi yang dihasilkan
                                      resep

  Berat porsi                         Berat hidangan matang per porsi
  -----------------------------------------------------------------------

Rumus BDD:

`berat_bersih_g = berat_kotor_g * (BDD_persen / 100)`

Jika resep sudah menyimpan berat bersih, jangan mengalikan berat
tersebut dengan BDD lagi saat menghitung gizi.

Jika harga pasar adalah harga bahan kotor/utuh, kebutuhan pembelian
dapat dihitung:

`berat_kotor_dibeli_g = berat_bersih_dibutuhkan_g / (BDD_persen / 100)`

Rumus tersebut hanya digunakan jika: - BDD diketahui dan sesuai dengan
bahan; - basis harga memang bahan kotor/utuh; - satuan sudah disamakan.

Jika harga sudah untuk bahan bersih/siap olah, jangan menerapkan BDD
lagi.

## 3.1 Rendemen dan berat hasil masak

Rumus konseptual:

`rendemen = berat_hasil_masak_g / total_berat_bahan_bersih_g`

`berat_porsi_g = berat_hasil_masak_g / jumlah_porsi`

Berat hasil masak idealnya diukur dari resep yang benar-benar dibuat.
Jika belum diukur, simpan sebagai estimasi yang jelas statusnya. Jangan
mengisi rendemen generik tanpa sumber atau pengukuran.

Berat hasil masak dipengaruhi oleh penyerapan air, penguapan, cairan
yang dibuang, tulang/bagian yang tidak disajikan, serta metode memasak.
Karena itu, total berat bahan bersih tidak selalu sama dengan berat
hasil masak.

Jika data hasil masak tidak tersedia: - jangan mengklaim berat porsi
matang sebagai fakta; - jangan membuat angka hasil masak palsu; - tandai
sebagai `unknown` atau `estimated`; - batasi klaim dan kelayakan
rekomendasi sesuai kebijakan produk.

------------------------------------------------------------------------

# 4. Perhitungan biaya: biaya pemakaian, biaya per porsi, dan biaya belanja

## 4.1 Keputusan utama

**Biaya resep harus dihitung secara proporsional berdasarkan jumlah
bahan yang benar-benar digunakan, bukan dengan membebankan harga satu
kemasan penuh.**

Contoh minyak goreng: - harga minyak: Rp15.000 per 1 liter; - resep
memakai 30 ml; - biaya pemakaian minyak = Rp15.000 / 1.000 ml × 30 ml =
**Rp450**.

Jangan memasukkan Rp15.000 sebagai biaya resep hanya karena minyak
dijual dalam kemasan 1 liter.

Prinsip yang sama berlaku untuk semua bahan, termasuk: - minyak
goreng; - kecap manis/kecap asin; - saus; - santan; - gula; - garam; -
tepung; - bumbu halus; - bawang merah/putih; - cabai; - rempah; - bahan
lain yang dibeli dalam kemasan besar tetapi hanya dipakai sebagian.

Contoh kecap: - satu botol 600 ml berharga Rp18.000; - resep memakai 15
ml; - biaya pemakaian = Rp18.000 / 600 ml × 15 ml = **Rp450**.

Contoh gula: - harga Rp18.000 per kg; - resep memakai 20 gram; - biaya
pemakaian = Rp18.000 / 1.000 gram × 20 gram = **Rp360**.

Angka contoh hanya ilustrasi rumus, bukan harga pasar yang sedang
berlaku.

## 4.2 Tiga angka biaya yang harus dibedakan

Jangan mencampurkan tiga konsep berikut:

1.  **Biaya pemakaian resep (`recipe_cost`)**: nilai bahan yang
    benar-benar dipakai untuk membuat seluruh batch resep.
2.  **Biaya bahan per porsi (`cost_per_serving`)**: biaya pemakaian
    resep dibagi jumlah porsi.
3.  **Biaya pembelian/pengadaan (`procurement_cost` / shopping list)**:
    uang yang benar-benar harus dibayar ketika membeli kemasan/ukuran
    jual. Ini dapat lebih besar daripada biaya pemakaian karena pembeli
    mungkin harus membeli satu botol atau satu kilogram penuh.

Contoh: - biaya kecap yang terpakai dalam resep: Rp450; - jika resep
menghasilkan 3 porsi: Rp150 per porsi; - tetapi jika pengguna belum
memiliki kecap dan harus membeli satu botol Rp18.000, pengeluaran kas
saat belanja adalah Rp18.000.

Website perlu menjelaskan perbedaan tersebut. Untuk rekomendasi menu dan
perbandingan efisiensi resep, gunakan biaya pemakaian atau biaya per
porsi. Untuk daftar belanja, tampilkan ukuran kemasan dan pengeluaran
pembelian secara terpisah.

Jangan menyebut biaya pemakaian Rp450 sebagai uang yang pasti cukup
untuk membeli kecap di toko. Itu adalah alokasi biaya bahan yang
dikonsumsi resep.

## 4.3 Rumus biaya

Jika harga dan kuantitas menggunakan satuan yang sama:

`biaya_bahan = (jumlah_pakai / jumlah_dalam_satuan_harga) * harga_satuan_harga`

Contoh harga per liter dan pemakaian ml:

`biaya = (ml_dipakai / 1000) * harga_per_liter`

Contoh harga per kilogram dan pemakaian gram:

`biaya = (gram_dipakai / 1000) * harga_per_kg`

Contoh harga per botol:

`biaya = (ml_dipakai / volume_botol_ml) * harga_per_botol`

Jika harga dinyatakan per kemasan, dataset harus menyimpan ukuran/isi
kemasan. Jangan menebak isi kemasan dari nama produk.

## 4.4 Satuan dan densitas

Jangan menganggap 1 ml selalu sama dengan 1 gram.

-   Konversi gram ke kilogram: 1.000 gram = 1 kg.
-   Konversi ml ke liter: 1.000 ml = 1 liter.
-   Air dapat menggunakan pendekatan densitas sekitar 1 g/ml pada
    kondisi umum jika asumsi tersebut dinyatakan.
-   Minyak, santan, kecap, dan cairan lain memerlukan densitas yang
    sesuai atau pengukuran.
-   Jika densitas tidak tersedia, pertahankan perhitungan biaya dalam ml
    jika harga juga per ml/liter. Jangan mengonversi ml ke gram secara
    diam-diam.

Simpan informasi densitas dan sumbernya bila konversi massa-volume
memang diperlukan.

## 4.5 Harga harus memiliki konteks

Setiap harga idealnya mempunyai: - ID bahan; - nilai harga; - satuan
harga (`kg`, `g`, `liter`, `ml`, `kemasan`, `butir`, dan sebagainya); -
ukuran kemasan jika harga per kemasan; - wilayah; - pasar/sumber; -
tanggal observasi; - URL atau identitas sumber; - basis bahan
(kotor/utuh atau bersih/siap olah); - status verifikasi.

Prioritas wilayah untuk penggunaan harga: 1. Kabupaten Madiun; 2. Kota
Madiun, dengan label bahwa ini bukan Kabupaten Madiun; 3. Jawa Timur; 4.
wilayah lain sebagai proxy, harus ditandai jelas.

Jangan mengklaim harga regional/provinsi sebagai harga aktual Kabupaten
Madiun. Harga lama harus memiliki tanggal dan tidak boleh ditampilkan
sebagai harga hari ini tanpa pembaruan.

------------------------------------------------------------------------

# 5. Perhitungan gizi

## 5.1 Basis komposisi gizi

Setiap data komposisi gizi harus menjelaskan: - identitas bahan yang
tepat; - kondisi bahan (mentah, matang, kering, segar, dan
sebagainya); - bagian yang dianalisis (bagian dapat dimakan); - basis
nilai (umumnya per 100 g); - sumber dan edisi; - tanggal/metadata sumber
bila tersedia; - status verifikasi; - satuan setiap zat gizi.

Jangan mencocokkan bahan hanya berdasarkan kemiripan nama. Contohnya,
ayam mentah tidak boleh otomatis menggunakan nilai ayam matang; jenis
ikan yang berbeda tidak otomatis saling menggantikan; susu kedelai tidak
boleh dipetakan ke susu sapi.

## 5.2 Rumus dasar

Untuk zat gizi yang nilai komposisinya per 100 gram:

`zat_gizi_resep = (berat_bersih_bahan_g / 100) * nilai_zat_gizi_per_100g`

Total resep adalah penjumlahan kontribusi seluruh bahan.

`zat_gizi_per_porsi = total_zat_gizi_resep / jumlah_porsi`

Rumus ini hanya valid jika basis bahan dan beratnya konsisten. Jika
diperlukan faktor retensi akibat pengolahan, gunakan hanya faktor yang
memiliki sumber tepercaya dan cocok dengan bahan serta metode memasak.

## 5.3 Minyak dan bahan yang tidak seluruhnya termakan

Pisahkan: - jumlah minyak/bahan yang digunakan dalam proses memasak; -
jumlah yang benar-benar tertahan/termakan dalam hidangan.

Untuk biaya, gunakan jumlah yang dipakai atau dikeluarkan dari
persediaan resep.

Untuk perhitungan gizi, gunakan jumlah yang benar-benar
dikonsumsi/tertahan jika datanya tersedia. Jika tingkat penyerapan tidak
diketahui, jangan menganggap otomatis 100% terserap atau 0% terserap.
Tandai nilai gizi sebagai estimasi dan jelaskan asumsi yang digunakan.

Aturan serupa berlaku untuk cairan rebusan yang dibuang, lemak yang
ditiriskan, kulit/tulang yang tidak dimakan, dan bahan yang tersisa.

## 5.4 Nilai yang tidak tersedia

Nilai gizi yang tidak tersedia harus `NULL`/unknown, bukan nol. Sistem
harus membedakan: - nol yang benar; - data tidak tersedia; - data tidak
relevan; - estimasi/proxy.

Jangan menyajikan total gizi seolah lengkap jika sebagian komponen
penting tidak diketahui.

------------------------------------------------------------------------

# 6. AKG dan interpretasi pemenuhan gizi

AKG adalah acuan kebutuhan harian berdasarkan kelompok umur, jenis
kelamin, dan kondisi fisiologis; AKG bukan komposisi gizi bahan makanan.

Sistem harus membedakan: - kebutuhan gizi harian; - target untuk waktu
makan tertentu; - kontribusi satu hidangan/komponen; - kontribusi paket
makan yang terdiri dari beberapa komponen.

Jangan membandingkan satu komponen makanan dengan AKG harian lalu
menyebutnya sebagai pemenuhan kebutuhan satu kali makan.

Jika sistem menampilkan persentase AKG:

`persentase_AKG = (asupan_zat_gizi / AKG_yang_sesuai) * 100`

Label harus menjelaskan apakah persentase tersebut kontribusi terhadap
AKG harian atau target makan tertentu. Pembagian target harian untuk
sarapan/makan siang/makan malam harus menjadi aturan produk yang
eksplisit, bukan asumsi tersembunyi.

Untuk anak, ibu hamil, ibu menyusui, atau kelompok khusus, gunakan
standar yang sesuai dan sumber resmi. Jangan melakukan diagnosis medis.

------------------------------------------------------------------------

# 7. Rekomendasi dan algoritma SAW

Engine utama harus deterministik. LLM hanya membuat penjelasan
berdasarkan hasil perhitungan backend.

Bobot rancangan awal: - Nutrisi: 40%; - Anggaran: 30%; - Lokal: 15%; -
Musim: 15%.

Bobot ini adalah konfigurasi awal yang harus dapat diubah dan
didokumentasikan, bukan konstanta yang ditanam di banyak tempat.

## 7.1 Hard constraints sebelum SAW

Sebelum menghitung skor, terapkan filter wajib: - anggaran maksimum; -
pantangan/alergi; - kategori komponen yang dibutuhkan; - batasan
pengguna lain yang memang wajib.

Menu yang melanggar alergi atau pantangan tidak boleh sekadar mendapat
skor rendah; menu harus dikeluarkan dari kandidat.

Jika data alergen tidak diketahui, jangan menganggap bahan aman.
Tampilkan status belum diketahui dan terapkan kebijakan keselamatan yang
konservatif.

## 7.2 Kriteria SAW

Hitung nilai kriteria secara konsisten: - Nutrisi: kesesuaian dengan
target pengguna, bukan sekadar semakin tinggi semakin baik. Kelebihan
zat gizi tertentu tidak selalu berarti lebih baik. - Anggaran:
kesesuaian biaya per porsi dengan batas anggaran. - Lokal: bukti
asal/produksi/ketersediaan komoditas di wilayah yang ditetapkan. -
Musim: bukti periode ketersediaan yang sesuai tanggal dan lokasi.

Tentukan apakah setiap kriteria merupakan benefit atau cost dan
dokumentasikan rumus normalisasinya.

## 7.3 Data tidak diketahui

Data unknown bukan nilai nol dan bukan otomatis berarti tidak memenuhi
kriteria.

Jika suatu kriteria tidak memiliki data: - jangan mengarang skornya; -
jangan diam-diam memberi skor maksimum/minimum; - tandai kelengkapan
data; - pilih kebijakan eksplisit: keluarkan kandidat dari perhitungan
tertentu, gunakan konfigurasi bobot yang dinormalisasi ulang dengan
label, atau tampilkan hasil dengan keterbatasan yang jelas.

Jika bobot dinormalisasi ulang karena data tidak tersedia, simpan
konfigurasi yang digunakan. Skor dari konfigurasi berbeda tidak selalu
dapat dibandingkan langsung.

Tampilkan penjelasan faktor yang benar-benar memengaruhi hasil. Jangan
menyatakan suatu menu diprioritaskan karena lokal atau sedang musim jika
datanya belum mendukung.

------------------------------------------------------------------------

# 8. Data lokal dan musiman

Bedakan: - lokasi produksi; - lokasi pasar; - wilayah distribusi; -
ketersediaan aktual; - produksi tahunan; - ketersediaan musiman.

Data produksi tahunan BPS tidak otomatis membuktikan bahwa bahan
tersedia di pasar pada tanggal tertentu. Data Kota Madiun tidak boleh
disebut data Kabupaten Madiun. Data Jawa Timur harus diberi label
sebagai proxy provinsi.

Untuk ketersediaan musiman, simpan: - ID bahan; - wilayah; -
bulan/periode; - status ketersediaan; - sumber; - tahun/periode data; -
status verifikasi.

Jika tidak ada bukti, statusnya unknown, bukan `false`.

------------------------------------------------------------------------

# 9. Alergen dan pantangan

Alergen harus dipetakan berdasarkan bahan yang benar-benar digunakan
dalam resep.

Bedakan: - alergen diketahui ada; - tidak ditemukan berdasarkan daftar
bahan yang tersedia; - belum diketahui; - risiko kontaminasi silang
belum dinilai.

Jangan menggunakan teks seperti "tidak teridentifikasi dari nama bahan
generik" sebagai nama alergen. Jangan menyimpan daftar alergen kosong
sebagai bukti bahwa bahan bebas alergen jika pemeriksaan belum
dilakukan.

Gabungkan alergen ganda ke dalam struktur yang benar. Perbaiki pemetaan
yang salah, misalnya susu kedelai tidak boleh dipetakan sebagai susu
sapi.

Jika pengguna menyatakan alergi terhadap bahan tertentu, kandidat yang
mengandung bahan tersebut harus difilter. Untuk status unknown, jangan
menjanjikan bahwa menu aman.

------------------------------------------------------------------------

# 10. Status kualitas data

Gunakan status yang konsisten dan terdokumentasi. Contoh: - `verified`:
diverifikasi dengan sumber/metode yang dapat ditelusuri; - `reviewed`:
sudah ditinjau, tetapi belum memenuhi seluruh kriteria validasi; -
`estimated`: hasil estimasi dengan metode/asumsi yang dicatat; -
`unverified`: ada nilai tetapi belum diverifikasi; - `unknown`:
informasi belum tersedia; - `not_applicable`: atribut memang tidak
berlaku.

Status sumber dan status operasional menu sebaiknya tidak dicampur.
Sebuah resep dapat berstatus draft sementara salah satu harga bahannya
verified; satu status tidak otomatis mengesahkan seluruh hidangan.

Jangan mengubah seluruh data menjadi `APPROVED` ketika import CSV.
Status harus dibaca dari file dan aturan validasi.

------------------------------------------------------------------------

# 11. Rekomendasi struktur dataset

Pertahankan file yang sudah ada jika kompatibel, tetapi arahkan struktur
logis ke pemisahan berikut:

1.  `01_master_hidangan.csv` --- katalog 120 hidangan/komponen.
2.  `02_master_bahan_pangan.csv` --- identitas 73 bahan dan atribut
    bahan.
3.  `03_komposisi_gizi.csv` --- zat gizi per basis bahan dan kondisi.
4.  `04_resep_bahan.csv` --- relasi hidangan-bahan, takaran bersih,
    satuan, dan metode.
5.  `05_harga_bahan.csv` --- harga dengan satuan, ukuran kemasan,
    wilayah, tanggal, dan basis harga.
6.  `06_ketersediaan_bahan_lokal.csv` --- data lokal dengan wilayah dan
    sumber.
7.  `07_alergen_bahan.csv` --- alergen dan status ketidakpastian.
8.  `08_hasil_pengolahan.csv` --- hasil masak, jumlah porsi, berat
    porsi, metode, dan sumber/pengukuran.
9.  `09_ketersediaan_musiman.csv` --- periode ketersediaan musiman.
10. `10_standar_akg.csv` --- acuan kebutuhan gizi.
11. `11_standar_antropometri.csv` --- hanya jika fitur antropometri
    benar-benar digunakan.
12. `12_referensi_sumber_data.csv` --- katalog sumber dan metodologi.

Nama file boleh disesuaikan dengan arsitektur kode yang sudah ada,
tetapi jangan menghilangkan makna dan pemisahan konsepnya.

Tabel hasil perhitungan seperti kalkulasi gizi resep, kalkulasi biaya,
skor SAW, dan hasil rekomendasi sebaiknya dihasilkan backend, bukan
diedit manual sebagai master CSV.

------------------------------------------------------------------------

# 12. Catatan khusus Dataset V2 yang harus diperiksa

Temuan audit sebelumnya yang wajib ditindaklanjuti:

1.  Dataset V2 mempertahankan 120 hidangan dan 73 bahan.
2.  Ada 11 identitas bahan yang sebelumnya ditandai ambigu; verifikasi
    sebelum pemetaan final.
3.  Ada dugaan duplikasi nanas pada BP0045/BP0070; periksa identitas dan
    referensinya sebelum menggabungkan. Jangan menghapus tanpa
    memastikan apakah bentuk/kondisinya berbeda.
4.  Ada 28 bahan yang tidak digunakan dalam resep; jangan otomatis
    dihapus. Tandai sebagai belum digunakan atau bahan cadangan katalog.
5.  Ada 625 baris resep draft untuk 120 hidangan. Semua harus tetap
    ditandai sebagai draft/estimasi sampai resep diuji.
6.  Jangan menganggap total berat bahan mentah harus sama dengan berat
    porsi matang. Perbandingan lama yang menunjukkan selisih \>10% harus
    dianalisis ulang dengan konsep hasil masak/rendemen.
7.  Ada campuran satuan gram dan ml. Jangan konversi tanpa densitas yang
    sesuai.
8.  Harga dalam dataset mencakup harga sekunder, asumsi uji, dan proxy
    wilayah. Jangan menyebut seluruh harga sebagai harga Kabupaten
    Madiun yang terverifikasi.
9.  Data ketersediaan lokal tahunan bukan data musim.
10. Komposisi gizi historis/proxy harus mempertahankan sumber dan
    status. Jangan menyebut seluruh nilai sebagai TKPI terverifikasi.
11. Beberapa bahan atau hidangan memiliki pemetaan yang perlu diperiksa,
    termasuk susu kedelai, jenis ikan, dan bahan substitusi.
12. Data lama dengan ID M/K tidak boleh dipetakan ke ID 120 hidangan
    baru berdasarkan tebakan.

Paket `Dataset Final Uji` yang pernah dibuat adalah bahan pengujian
teknis. Paket tersebut bukan dataset final terverifikasi. Angka estimasi
boleh dipertahankan untuk pengujian jika label dan statusnya terlihat
jelas.

------------------------------------------------------------------------

# 13. Aturan import CSV di website

Fitur upload CSV harus memiliki alur aman:

1.  **Upload/staging**: file masuk ke area sementara; database utama
    belum berubah.
2.  **Schema validation**: cek nama kolom, tipe data, kolom wajib,
    encoding, dan format.
3.  **Data validation**: cek ID unik, foreign key, nilai negatif,
    satuan, duplikasi, status, tanggal, wilayah, dan basis harga/gizi.
4.  **Preview**: tampilkan jumlah baris baru, berubah, tidak berubah,
    ditolak, dan peringatan.
5.  **Approval**: admin mengonfirmasi perubahan.
6.  **Atomic import**: jalankan dalam transaksi; jika gagal, rollback.
7.  **Audit log**: simpan siapa mengimpor, kapan, file/version, dan
    ringkasan perubahan.
8.  **Recalculation**: perubahan bahan, resep, harga, atau komposisi
    gizi memicu kalkulasi ulang data turunan yang relevan.

Gunakan upsert berdasarkan ID dengan kebijakan konflik yang jelas.
Jangan menghapus record yang tidak ada dalam CSV kecuali admin secara
eksplisit memilih operasi sinkronisasi penuh dan melihat dampaknya.

Sediakan validasi dry-run agar admin dapat mengetahui dampak import
sebelum menerapkannya.

------------------------------------------------------------------------

# 14. Perilaku UI yang diharapkan

Pada hasil rekomendasi, pengguna sebaiknya dapat membuka detail hidangan
dan melihat: - nama dan kategori komponen; - bahan dan takaran per
resep/porsi; - metode memasak jika tersedia; - berat hasil masak dan
berat porsi jika tervalidasi; - energi, protein, lemak, karbohidrat, dan
zat gizi lain yang tersedia; - biaya pemakaian resep; - biaya per
porsi; - perbedaan biaya pemakaian dan estimasi uang belanja jika
relevan; - status estimasi/verifikasi; - sumber dan tanggal data; -
alasan rekomendasi berdasarkan kriteria yang benar-benar tersedia.

Jangan menampilkan angka estimasi tanpa label. Jangan menampilkan grafik
pemenuhan AKG yang membuat pengguna mengira satu komponen adalah satu
paket makan lengkap.

LLM boleh menghasilkan penjelasan yang mudah dipahami, tetapi inputnya
harus berupa hasil kalkulasi backend dan metadata sumber. LLM tidak
boleh mengubah nilai gizi, biaya, bobot, atau ranking.

------------------------------------------------------------------------

# 15. Pengujian dan kriteria penerimaan

OpenCode harus melakukan audit dan pengujian, bukan sekadar mengubah
file agar terlihat lengkap.

## 15.1 Uji perhitungan biaya

Buat unit test minimal: - minyak 1 liter Rp15.000, pemakaian 30 ml
menghasilkan Rp450; - kecap 600 ml Rp18.000, pemakaian 15 ml
menghasilkan Rp450; - gula 1 kg Rp18.000, pemakaian 20 g menghasilkan
Rp360; - biaya per porsi = biaya seluruh batch dibagi jumlah porsi; -
procurement cost tetap menunjukkan ukuran kemasan yang harus dibeli,
bukan disamakan dengan recipe cost.

Gunakan angka tersebut hanya sebagai fixture pengujian, bukan data harga
produksi.

Uji juga: - harga per kg dengan resep gram; - harga per liter dengan
resep ml; - harga per kemasan; - bahan dengan BDD; - harga berbasis
bahan bersih versus bahan utuh; - pembulatan rupiah; - harga yang sudah
kedaluwarsa atau tidak memiliki tanggal; - densitas yang tidak tersedia.

## 15.2 Uji perhitungan gizi

-   Komposisi per 100 g dikalikan berat bersih/100.
-   BDD tidak diterapkan dua kali.
-   Kondisi mentah/matang harus cocok.
-   Minyak digunakan dan minyak tertahan tidak disamakan.
-   Nilai unknown tidak dianggap nol.
-   Total batch dibagi jumlah porsi.
-   Hasil pengolahan tidak digunakan untuk mengubah nilai gizi tanpa
    dasar.

## 15.3 Uji integritas data

-   120 ID hidangan tetap unik dan dipertahankan.
-   ID bahan unik setelah duplikasi diperiksa.
-   Semua foreign key valid.
-   Tidak ada kuantitas negatif.
-   Satuan dikenal dan konsisten.
-   Tidak ada status verified palsu.
-   Unknown tetap unknown.
-   Data wilayah dan tanggal tidak hilang.
-   Semua data turunan dapat dilacak ke versi sumbernya.

## 15.4 Uji rekomendasi

-   Hard constraints anggaran dan alergi diterapkan sebelum SAW.
-   Skor dapat direproduksi.
-   Bobot berjumlah 100% untuk konfigurasi lengkap.
-   Missing data ditangani sesuai kebijakan eksplisit.
-   Ranking tidak menggunakan data lokal/musim yang tidak terbukti.
-   Penjelasan LLM sesuai hasil backend dan tidak mengarang alasan.

## 15.5 Uji import

-   CSV valid berhasil dipreview dan diimpor.
-   CSV invalid ditolak dengan pesan baris/kolom yang jelas.
-   Foreign key rusak tidak masuk database.
-   Import gagal melakukan rollback.
-   Import ulang file yang sama tidak menggandakan record.
-   Riwayat dan audit log tercatat.
-   Perubahan sumber memicu recalculation yang sesuai.

------------------------------------------------------------------------

# 16. Tahapan implementasi yang diminta kepada OpenCode

Jangan mengerjakan semuanya sekaligus tanpa audit. Ikuti urutan:

## Tahap 1 --- Audit kode dan data yang benar-benar ada

-   Baca seluruh CSV aktual dan data dictionary.
-   Periksa model ORM, migration, schema API, importer, kalkulator
    biaya/gizi, SAW, dan UI.
-   Petakan setiap kolom CSV ke tabel dan field backend.
-   Laporkan mismatch. Jangan mengubah file dulu.
-   Pertahankan semua 120 hidangan.

## Tahap 2 --- Perbaiki model dan kontrak data

-   Definisikan berat kotor, bersih, hasil masak, jumlah porsi, berat
    porsi.
-   Definisikan basis harga dan ukuran kemasan.
-   Definisikan basis komposisi gizi dan kondisi bahan.
-   Definisikan status verifikasi dan unknown.
-   Buat migration yang aman dan backward-compatible bila memungkinkan.

## Tahap 3 --- Implementasi kalkulator

-   Implementasikan prorata harga bahan untuk semua bahan, termasuk
    minyak, kecap, santan, gula, garam, saus, dan bumbu.
-   Pisahkan recipe cost, cost per serving, dan procurement cost.
-   Implementasikan BDD satu kali sesuai basis harga dan berat.
-   Implementasikan kalkulasi gizi dengan basis yang konsisten.
-   Pisahkan jumlah minyak dipakai dan jumlah minyak tertahan.
-   Jangan membuat rendemen/densitas/faktor retensi tanpa data.

## Tahap 4 --- Importer dan admin workflow

-   Implementasikan staging, validation, preview, approval, transaction,
    rollback, dan audit log.
-   Pertahankan status sumber.
-   Tambahkan laporan kesalahan per baris.

## Tahap 5 --- Integrasi rekomendasi

-   Pastikan hard constraints diterapkan sebelum SAW.
-   Pastikan data unknown tidak dianggap nol.
-   Pastikan bobot dan normalisasi terdokumentasi.
-   Pastikan LLM hanya menjelaskan output backend.

## Tahap 6 --- UI dan pengujian

-   Tampilkan biaya pemakaian dan biaya per porsi secara jelas.
-   Tampilkan biaya pembelian/daftar belanja secara terpisah.
-   Tampilkan status estimasi dan sumber.
-   Uji seluruh rumus dengan unit test.
-   Buat laporan sebelum/sesudah, daftar perubahan file, hasil test, dan
    masalah yang belum terselesaikan.

------------------------------------------------------------------------

# 17. Instruksi tegas untuk OpenCode

-   Jangan membuat dataset baru dari nol jika dataset V2 yang ada masih
    dapat diperbaiki.
-   Jangan menghapus 120 hidangan.
-   Jangan mengganti angka yang tidak diketahui dengan angka rekaan.
-   Jangan mengubah data estimasi menjadi verified.
-   Jangan menganggap semua harga per kemasan sebagai biaya resep penuh.
-   Jangan membebankan 1 liter minyak atau 1 botol kecap penuh ketika
    resep hanya memakai sebagian.
-   Jangan menganggap 1 ml = 1 gram untuk semua cairan.
-   Jangan menerapkan BDD dua kali.
-   Jangan menyamakan berat bahan mentah dengan berat hasil masak.
-   Jangan membuat rendemen, penyerapan minyak, densitas, atau retensi
    zat gizi tanpa sumber/pengukuran.
-   Jangan mengklaim data Kota Madiun/Jawa Timur sebagai data Kabupaten
    Madiun.
-   Jangan mengklaim data produksi tahunan sebagai ketersediaan pasar
    atau musim aktual.
-   Jangan menjadikan LLM sebagai mesin perhitungan atau ranking.
-   Jangan melakukan perubahan destruktif tanpa backup, migration, dan
    laporan.
-   Jika ada keputusan yang belum dapat dipastikan dari data/kode,
    laporkan sebagai blocker atau unknown; jangan menebak.

## Output yang wajib dikembalikan OpenCode

1.  Audit kondisi awal.
2.  Peta CSV → model database → API → UI.
3.  Daftar masalah berdasarkan tingkat kritis.
4.  Rancangan skema dan aturan bisnis final.
5.  Daftar file yang diubah.
6.  Migration dan perubahan kode.
7.  Unit test dan hasil test.
8.  Contoh kalkulasi biaya minyak, kecap, gula, serta biaya per porsi.
9.  Daftar data yang masih estimated/unverified/unknown.
10. Laporan risiko dan pekerjaan lanjutan.

**Definisi selesai:** sistem tidak hanya berhasil mengimpor CSV, tetapi
menghitung biaya bahan secara proporsional, menghitung gizi berdasarkan
basis yang benar, menjaga ketidakpastian data, menghasilkan rekomendasi
yang dapat ditelusuri, dan tidak mengubah data produksi secara
diam-diam.
