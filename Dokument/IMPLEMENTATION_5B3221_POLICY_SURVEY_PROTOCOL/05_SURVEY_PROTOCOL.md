# 05 — Protokol Survei Harga Makanan Siap Santap

Status: **DRAF PROTOKOL — BELUM DILAKSANAKAN** | Cakupan: Kabupaten Madiun dan Kota Madiun | Kategori penjual: `WARUNG_MAKAN`

## 1. Tujuan survei
Mengumpulkan harga aktual menu makanan siap santap yang dijual warung makan umum di Kabupaten/Kota Madiun, beserta bukti dan konteks porsi, tanpa mencampurkannya dengan harga bahan atau biaya memasak resep.

## 2. Prinsip dasar
- Satu formulir = satu observasi: satu menu, satu warung, satu lokasi, satu tanggal/waktu, satu deskripsi porsi, satu harga.
- Harga adalah harga jual aktual yang diamati/dikonfirmasi, bukan estimasi, harga bahan mentah, atau harga daerah lain.
- Nama menu asli warung dipertahankan; nama standar opsional.
- Jangan mengarang nama warung, harga, porsi, berat, tanggal, atau bukti. Data tidak diketahui dibiarkan NULL/kosong, bukan 0.
- Minta izin sebelum observasi/foto; jangan merekam data pribadi yang tidak perlu.
- Tidak wajib membeli; bukti transaksi hanya bila tersedia secara sukarela.
- Semua data awal berstatus `UNVERIFIED` sampai diperiksa verifikator.

## 3. Peran
- **Enumerator/pencatat**: memilih/mengunjungi warung sesuai sampling, mengisi formulir, mengumpulkan bukti berizin, menyerahkan data.
- **Verifikator**: memeriksa kelengkapan, konsistensi, bukti, privasi, duplikasi, dan wilayah; memutuskan `REVIEWED`, `VERIFIED` (bila kriteria), `REJECTED`, atau mengembalikan untuk perbaikan. Idealnya berbeda dari pencatat.
- **Koordinator/administrator**: menyiapkan kode, pelatihan, daftar lokasi, dan audit; tidak mengubah isi observasi.

## 4. Alur kerja 12 langkah
| Langkah | Aktor | Kegiatan | Keluaran |
|---|---|---|---|
| 1 | Koordinator | Memilih warung berdasarkan rancangan sampling dan menetapkan kode | Rencana rute/kuota; `vendor_code` |
| 2 | Enumerator | Mengidentifikasi lokasi warung dan meminta izin singkat | Lokasi, kecamatan, kab/kota; izin |
| 3 | Enumerator | Mengidentifikasi menu yang dijual dan mencatat nama asli | Nama menu, kategori, deskripsi |
| 4 | Enumerator | Mencatat harga aktual yang tertera/dikonfirmasi | `observed_price_idr`, satuan, kondisi |
| 5 | Enumerator | Mencatat deskripsi porsi | Porsi faktual; berat hanya bila diukur |
| 6 | Enumerator | Mencatat metode pengamatan | `observation_method` |
| 7 | Enumerator | Mengumpulkan bukti dengan izin (foto/catatan) | Referensi bukti, status privasi |
| 8 | Enumerator/koordinator | Memeriksa kelengkapan formulir | Data lengkap, siap diajukan |
| 9 | Enumerator | Mengajukan data kepada verifikator | Status `UNVERIFIED` |
| 10 | Verifikator | Memeriksa konsistensi, bukti, duplikasi, privasi, wilayah | Checklist verifikasi |
| 11 | Verifikator | Menerima, mengembalikan, atau menolak | `REVIEWED`/`REJECTED` atau kembali `UNVERIFIED` |
| 12 | Verifikator/koordinator | Data diterima dipertimbangkan untuk tampil sesuai kebijakan; `VERIFIED` hanya bila kriteria | Status akhir dan audit |

## 5. Aturan pengisian lapangan
- Isi formulir ringkas bagian A–G sesuai `06_FIELD_SURVEY_FORM.md`; gunakan kode yang diberikan koordinator, bukan nama pribadi.
- `vendor_type` selalu `WARUNG_MAKAN`; `kabupaten_kota` hanya `KABUPATEN_MADIUN` atau `KOTA_MADIUN`.
- Kategori menu salah satu dari 9 kategori; paket lengkap = `MAKANAN_LENGKAP`; jangan memecah harga paket menjadi komponen.
- `observed_price_idr` bilangan bulat > 0; `price_unit` dan `price_condition` dipilih dari daftar; `observed_at` tidak di masa depan.
- `portion_name` dan `portion_description` wajib faktual. `portion_weight_g` diisi hanya bila ditimbang/diketahui; jika tidak, NULL dan metode `TIDAK_DIUKUR`. Jangan menaksir dari foto.
- `item_count` diisi bila dapat dihitung; NULL bila tidak, dengan penjelasan di `notes`, jangan diisi 0.
- Bukti: utamakan catatan observasi; foto hanya dengan izin dan tanpa data pribadi. `evidence_reference` adalah kode internal, bukan URL publik.
- `verification_status` awal `UNVERIFIED`; enumerator tidak mengisi `REVIEWED`/`VERIFIED`/`REJECTED`.

## 6. Aturan metode observasi
- Metode yang disarankan: `KOMBINASI` (observasi langsung + wawancara singkat + dokumentasi dengan izin).
- Bila hanya mengamati papan harga: gunakan `OBSERVASI_LANGSUNG` atau `DOKUMENTASI_DAFTAR_HARGA`.
- Bila bertanya singkat: `WAWANCARA_SINGKAT`.
- Bila ada bukti transaksi sukarela: `BUKTI_TRANSAKSI`; bukan syarat.
- Jika harga tidak jelas, berbeda antar petugas, atau tidak dapat dikonfirmasi: jangan menulis angka; catat di `notes` dan serahkan ke verifikator untuk ditolak/dikembalikan.

## 7. Wilayah dan data proxy
- Pilot hanya menerima data dari Kabupaten Madiun dan Kota Madiun; keduanya `MADIUN_LOCAL`, tetapi `kabupaten_kota` tetap dicatat terpisah.
- Warung di luar wilayah atau data proxy tidak boleh dicatat sebagai lokal. Bila ditemukan saat survei, keluarkan dari sampel dan catat pada log bila relevan.

## 8. Penolakan, koreksi, dan bukti
- Alasan penolakan menggunakan daftar di `10_VERIFICATION_SOP.md`; ditolak berarti disimpan untuk audit, tidak tampil publik.
- Koreksi tidak dilakukan dengan menimpa data lama: buat observasi baru dengan referensi `correction_of_observation_id`; data lama tetap ada dan dapat ditolak/diarsipkan sesuai aturan.
- Bukti tidak boleh diunggah ke tempat publik. Simpan di penyimpanan terbatas sesuai kebijakan privasi yang disetujui.

## 9. Hal yang dilarang
- Mengarang data, menaksir berat dari foto, memakai harga bahan sebagai harga siap santap, mencampur data luar Madiun sebagai lokal, memotret tanpa izin, mencatat nomor pribadi, atau menganggap formulir lengkap otomatis terverifikasi.
- Mengubah mesin SAW, gizi, biaya resep, anggaran, atau file pengguna. Tidak ada implementasi perangkat lunak pada stage ini.
