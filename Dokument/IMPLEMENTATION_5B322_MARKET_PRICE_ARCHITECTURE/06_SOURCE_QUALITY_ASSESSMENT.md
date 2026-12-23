# 06 — Penilaian Kualitas Sumber

Status: **VERIFIED (penilaian)** | Detail sumber: `artifacts/source_discovery.csv`

## Dimensi penilaian
1. Otoritas sumber (resmi/pribadi). 2. Kedekatan dengan harga siap santap (langsung vs proxy). 3. Granularitas (per menu/penyedia vs agregat). 4. Kemutakhiran. 5. Dapat diverifikasi (URL/bukti). 6. Keterbatasan penggunaan.

## Matriks penilaian
| Sumber | Otoritas | Kedekatan harga siap santap | Granularitas | Kemutakhiran | Dapat diverifikasi | Nilai untuk stage |
|---|---|---|---|---|---|---|
| SRC-01 AKSATA | Tinggi (dinas daerah) | Tidak langsung (bahan pokok) | Komoditas pasar | Diperbarui berkala (situs) | Ya (URL resmi) | Konteks harga bahan; **bukan** harga siap santap |
| SRC-02 SISKAPERBAPO | Tinggi (disperindag provinsi) | Tidak langsung (bahan pokok) | Komoditas per pasar | Harian | Ya | Konteks; **bukan** harga siap santap |
| SRC-03 BPS 2025 | Tinggi (BPS) | Tidak langsung/agregat | Rata-rata kab/kota | Tahunan | Ya (publikasi resmi; isi belum ditelaah) | Kandidat sekunder untuk konteks; tidak untuk observasi harga |
| SRC-04 BPS Jatim 2021 | Tinggi (BPS, arsip) | Tidak langsung | Indeks/agregat | Usang (2021) | Ya | Sejarah/konteks; tidak untuk harga terkini |
| SRC-05 Survei langsung | — | Langsung | Per penyedia/menu/observasi | Sesuai tanggal survei | Ya bila bukti tersimpan | **Sumber utama yang dituju** |
| SRC-06 Daftar harga penyedia | Sedang–tinggi | Langsung | Per menu | Sesuai tanggal | Ya bila didokumentasikan | Sumber utama/sekunder yang baik |
| SRC-07 Dokumentasi publik penjual | Sedang | Langsung | Per menu | Perlu verifikasi ulang | Ya bila ada bukti | Sumber pendukung |
| SRC-08 Media lokal | Rendah–sedang | Tidak langsung | Naratif | Bervariasi | Terbatas | Tidak dipakai sebagai bukti harga |

## Prinsip penilaian bukti
- Sumber institusi resmi **tidak otomatis** berarti data itu adalah harga siap santap; harus sesuai domain (menu yang dijual, porsi, penyedia).
- Sumber sekunder hanya boleh memberi konteks; tidak boleh menjadi `VERIFIED` tanpa bukti primer yang memadai.
- Bukti observasi dinilai: keterkaitan dengan menu/penyedia, kejelasan porsi, tanggal, keaslian (hash/arsip), dan redaksi privasi.
- Semua sumber publik pada stage ini diberi status terbatas dan **tidak diimpor**.

## Kesimpulan
Belum ada sumber harga siap santap dengan kualitas memadai untuk ditampilkan. Kualitas sumber yang tersedia hanya mendukung konteks harga bahan pangan. Pengumpulan data primer dengan protokol baku adalah prasyarat implementasi tampilan publik.
