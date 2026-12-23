# 05 — Riset Sumber Harga Siap Santap

Status: **PARTIALLY_VERIFIED (sumber institusi teridentifikasi)** | Data harga siap santap: **NOT_AVAILABLE** | Detail: `artifacts/source_discovery.csv`

## 1. Hierarki sumber yang dituju (Stage 2)
1. Survei langsung warung/kantin (primer, bukti dokumentasi).
2. Informasi harga dari penyedia makanan (pernyataan/daftar harga).
3. Dokumentasi menu/daftar harga resmi penjual (foto papan menu, kanal resmi).
4. Sumber publik yang dapat diverifikasi.
5. Sumber sekunder (wajib label keterbatasan).

## 2. Temuan sumber publik (diakses melalui pencarian web, 2026-12-21)
| ID | Sumber | URL | Wilayah | Data tersedia | Keterbatasan | Status |
|---|---|---|---|---|---|---|
| SRC-01 | AKSATA — Dinas Perdagangan, Koperasi dan Usaha Mikro Kabupaten Madiun (situs resmi) | https://aksata.madiunkab.go.id/ | Kabupaten Madiun | Harga rata-rata & perubahan komoditas barang pokok pasar | Hanya bahan pokok; bukan menu/harga siap santap per penyedia | Terverifikasi sebagai sumber institusi; TIDAK untuk harga siap santap |
| SRC-02 | SISKAPERBAPO — Disperindag Jawa Timur | https://siskaperbapo.jatimprov.go.id/harga-komoditas | Jawa Timur (termasuk pasar Kab./Kota Madiun: Pasar Dolopo, Dungus, Pagotan, Caruban, Pasar Besar, Sleko, Srijaya) | Harga harian komoditas pangan pokok per pasar | Hanya bahan pokok; bukan harga menu siap santap | Terverifikasi sebagai sumber institusi; TIDAK untuk harga siap santap |
| SRC-03 | BPS — Publikasi Harga Konsumen Beberapa Barang Kelompok Makanan, Minuman, dan Tembakau 150 Kabupaten/Kota di Indonesia 2025 | https://www.bps.go.id/id/publication/2026/05/25/bf36d878c5798c171a033709/harga-konsumen-beberapa-barang-kelompok-makanan--minuman--dan-tembakau-150-kabupaten-kota-di-indonesia-2025.html | Nasional (termasuk kota terpilih) | Rata-rata harga konsumen beberapa barang kelompok makanan/minuman/tembakau | Agregat bulanan/tahunan; rincian komoditas siap santap belum ditelaah; bukan per penyedia/menu | **Unverified isi** — kandidat sekunder, perlu telaah publikasi & izin |
| SRC-04 | BPS Provinsi Jawa Timur — Indeks Harga Konsumen 8 Kota di Provinsi Jawa Timur 2021 (arsip PDF) | https://disperindag.jatimprov.go.id/download/download?file=1661933691xS_A5.pdf | Kota Madiun + 7 kota | IHK & komoditas penyumbang inflasi; menyebut komoditas "nasi dengan lauk" sebagai penyumbang inflasi Kota Madiun 2021 | Histori 2021; indeks/agregat; bukan harga menu terkini per penjual | Arsip resmi tapi tidak aktual; konteks saja |
| SRC-05 | Survei langsung warung/kantin (rencana) | BELUM_ADA | Kabupaten + Kota Madiun (target) | Harga, porsi, menu, penyedia, bukti | Belum dilakukan | **NOT_AVAILABLE** |
| SRC-06 | Daftar harga resmi penyedia (rencana) | BELUM_ADA | Lokal Madiun (target) | Harga menu terdokumentasi | Belum dikumpulkan | **NOT_AVAILABLE** |
| SRC-07 | Dokumentasi menu/daftar harga publik penjual (rencana) | BELUM_ADA | Lokal Madiun (target) | Foto papan menu/daftar harga | Belum dikumpulkan | **NOT_AVAILABLE** |
| SRC-08 | Berita/media lokal | — | Madiun/Jatim | Konteks umum harga pangan | Bukan bukti harga menu | Tidak dipakai sebagai bukti |

## 3. Analisis celah (gap)
- Tidak ada sumber publik teridentifikasi yang menyediakan harga menu siap santap tingkat penyedia di Kabupaten/Kota Madiun. Sumber resmi yang ada berfokus pada **komoditas bahan pokok** (harga bahan, bukan harga masakan).
- BPS memiliki komponen "makanan dan minuman jadi"/"nasi dengan lauk" dalam statistik pengeluaran/IHK, tetapi itu **agregat statistik**, bukan harga menu per warung; tidak dapat dipakai sebagai harga observasi atau bukti verifikasi.
- Karena itu, sumber utama yang harus dibangun adalah **survei primer** (SRC-05/06/07). Tidak ada angka, nama warung, porsi, atau tanggal survei yang dikarang pada stage ini.

## 4. Rancangan protokol survei awal (usulan, NEEDS_USER_APPROVAL DEC-08)
- Unit sampel: penyedia per kecamatan di Kabupaten Madiun dan Kota Madiun; catat alamat/lokasi usaha saja (tanpa data pribadi).
- Formulir: identitas penyedia/jenis, nama menu asli, kategori/bentuk, deskripsi porsi, harga rupiah, tanggal, metode, bukti (foto papan menu/struk/catatan), catatan.
- Bukti: foto yang diredaksi (tanpa wajah/plat/telepon), hash SHA-256, referensi penyimpanan.
- Tidak mengumpulkan harga dari satu penjual lalu mengklaim mewakili kabupaten/kota; laporkan cakupan sampel.
- Verifikasi: peninjau memeriksa kelengkapan; verifikator independen mengonfirmasi; status awal UNVERIFIED.
- Etika: izin/penjelasan singkat ke penjual; tidak merekam data pribadi yang tidak diperlukan.

## 5. Pernyataan kejujuran data
- Semua sumber publik di atas **bukan** data harga siap santap dan tidak diimpor ke sistem.
- Tidak ada data harga siap santap yang tersedia saat ini → semua tampilan publik harus "Belum tersedia" sampai survei primer terbukti.
