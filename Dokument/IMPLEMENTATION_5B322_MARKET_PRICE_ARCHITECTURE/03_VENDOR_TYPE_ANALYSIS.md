# 03 — Analisis Jenis Penyedia Makanan

Status: **VERIFIED (taksonomi)** | Data penyedia riil: **NOT_AVAILABLE** | Detail: `artifacts/vendor_types.csv`

## Prinsip
Semua jenis penyedia diakui tanpa mengasumsikan standar porsi yang sama. Jenis penyedia memengaruhi pembandingan harga; porsi & bentuk menu tetap wajib dicatat per menu/observasi.

## Taksonomi jenis penyedia
| Kode | Jenis | Ciri utama | Risiko pembandingan | Prioritas survei |
|---|---|---|---|---|
| WARUNG_MAKAN | Warung makan | Menu nasi + lauk; porsi ditentukan penjual | Porsi/komposisi beragam; paket vs komponen | TINGGI |
| RUMAH_MAKAN | Rumah makan | Menu daftar relatif tetap | Variasi paket | SEDANG |
| KANTIN_SEKOLAH | Kantin sekolah | Porsi anak, harga rendah | Tidak sebanding porsi dewasa | SEDANG |
| KANTIN_KAMPUS | Kantin kampus | Harga mahasiswa, musiman akademik | Musiman | SEDANG |
| PEDAGANG_KAKI_LIMA | PKL/keliling | Berpindah, menu terbatas | Lokasi sulit diverifikasi ulang | RENDAH–SEDANG |
| KATERING | Katering | Paket pesanan, volume | Tidak sebanding eceran | RENDAH |
| KANTIN_INSTANSI | Kantin kantor/fasilitas umum | Bisa tersubsidi | Subsidi siang | RENDAH |
| PENYEDIA_MBG | Dapur SPPG/penyedia program | Harga program, bukan jual bebas | Bukan harga pasar eceran | RENDAH (konteks) |
| PENYEDIA_LAINNYA | Lainnya | Toko/gerai/musiman | Perlu tinjauan | RENDAH |
| UNKNOWN | Belum diketahui | Tidak cukup bukti | Dilarang diasumsikan | — |

## Keputusan desain
- `vendor_type` disimpan di `market_vendors`; dapat menjadi filter tapi **tidak otomatis** memisahkan atau menggabungkan kelompok harga kecuali dinyatakan dalam definisi kelompok pembanding (lihat `11_PORTION_AND_COMPARABILITY_RULES.md`).
- Default rilis awal: tampilkan per penyedia dan kelompokkan hanya bila bentuk menu, porsi, dan jenis penyedia sebanding; jangan mencampur kantin sekolah dengan warung porsi dewasa.
- Tidak ada nama/alamat penyedia nyata yang dicatat pada stage ini.

## Implikasi pengumpulan data
- Formulir survei wajib memilih jenis penyedia (bukan teks bebas) + catatan; jenis `UNKNOWN` diizinkan tetapi tidak masuk agregasi.
- Penyedia dengan nama sama dapat berbeda cabang; identitas memakai vendor_id + alamat/lokasi (bila ada), bukan nama saja.
