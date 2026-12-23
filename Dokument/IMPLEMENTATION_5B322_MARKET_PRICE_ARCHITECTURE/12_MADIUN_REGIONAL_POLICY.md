# 12 — Kebijakan Wilayah Operasional Madiun

Status: **VERIFIED (kebijakan desain)**

## 1. Definisi
- `MADIUN` sebagai wilayah operasional = **Kabupaten Madiun + Kota Madiun**.
- penggabungan ini **hanya** untuk klasifikasi operasional/penayangan lokal; bukan bukti bahwa harga, daya beli, pola konsumsi, atau distribusi makanan kedua wilayah identik.
- Asal administratif setiap data WAJIB tetap disimpan terpisah: `kabupaten_kota` (minimal `KABUPATEN_MADIUN` / `KOTA_MADIUN` / wilayah lain), dilengkapi `kecamatan`, `desa_kelurahan` bila ada.

## 2. Klasifikasi operasional
| Asal administratif | wilayah_operasional | Perlakuan tampilan |
|---|---|---|
| Kabupaten Madiun | MADIUN_LOCAL | Harga lokal; dapat difilter/kelompokkan; tetap ditampilkan asal kabupaten |
| Kota Madiun | MADIUN_LOCAL | Sama; asal kota tetap terlihat; tidak otomatis disamakan dengan Kabupaten |
| Kabupaten/Kota lain di Jawa Timur | PROXY_JAWA_TIMUR | Berlabel proxy; tidak dicampur ke rentang/rata-rata lokal |
| Luar Jawa Timur | PROXY_LUAR_JAWA_TIMUR (klasifikasi proxy sesuai) | Berlabel proxy luar; tidak dicampur ke lokal |
| Tidak diketahui | UNKNOWN | Tidak tampil sebagai lokal; perlu verifikasi |

## 3. Aturan turunan & query
- `wilayah_operasional` dihitung dari `kabupaten_kota` (bukan sebaliknya) dan tidak pernah menimpa asal administratif.
- Query default publik: `MADIUN_LOCAL`; pengguna dapat memilih "Madiun (Kab+Kota)" untuk melihat keduanya, tetapi hasil tetap menampilkan asal kab/kota per penyedia dan **tidak** merata-ratakan lintas kab/kota tanpa deklarasi kelompok.
- Data PROXY hanya muncul pada tampilan terpisah dengan label mencolok; dilarang masuk ke statistik/kiriman "harga lokal".
- Vendor dengan alamat tidak jelas diverifikasi → `UNKNOWN`, bukan dipaksa `MADIUN_LOCAL`.
- Tidak ada data wilayah lain yang otomatis dianggap harga lokal Madiun.

## 4. Konsistensi dengan sistem yang ada
- Enum `MADIUN_LOCAL` / `PROXY_JAWA_TIMUR` konsisten dengan label kualitas harga bahan yang sudah dipakai UI (`quality-display.ts`).
- Data `regions` saat ini hanya berisi `Kabupaten Madiun` (id 1) dan tidak memuat Kota Madiun; desain market price tidak bergantung pada tabel `regions` lama, melainkan menyimpan nama/kode wilayah sendiri yang dapat memuat Kabupaten dan Kota Madiun.
- Wilayah operasional pada harga siap santap tidak mengubah kebijakan wilayah harga bahan atau formula.

## 5. Pengungkapan ke pengguna
- Tampilkan asal administratif (Kabupaten/Kota, kecamatan bila ada) dan label lokal/proxy.
- Sertakan catatan: data lokal Madiun mencakup Kabupaten Madiun dan Kota Madiun; harga dapat berbeda antar wilayah.
