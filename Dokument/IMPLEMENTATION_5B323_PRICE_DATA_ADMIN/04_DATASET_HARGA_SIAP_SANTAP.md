# 04 — Dataset Harga Makanan Siap Santap (`READY_TO_EAT_PRICE`)

## Ringkasan
- Artefak: `artifacts/harga_makanan_siap_santap_5b323.csv` (**138 observasi**).
- **7 warung** (semua `WARUNG_MAKAN`), **138 menu** (unik per warung), **138 observasi harga**.
- Sumber: 7 halaman MenuKuliner.net (lihat laporan 02), `source_type=PUBLIC_WEB_AGGREGATOR`, `source_date=2026-12-15`, `collected_at=2026-12-22T17:00:00`.
- Semua berstatus **`UNVERIFIED`**; `expires_at=2027-03-15` (source_date + 90 hari); belum ada yang `VERIFIED`/`REVIEWED`/`EXPIRED`.
- Semua `vendor_type='WARUNG_MAKAN'`; tidak ada kantin/katering/institusi.

## Sebaran kategori (9 kategori tetap)
| Kategori | Jumlah |
|---|---:|
| MINUMAN | 49 |
| MAKANAN_RINGAN | 22 |
| MAKANAN_POKOK | 4 |
| LAUK_HEWANI | 20 |
| LAUK_NABATI | 7 |
| SAYURAN | 3 |
| MAKANAN_LENGKAP | 33 |
| BUAH | 0 (tidak ada menu buah di halaman sumber) |

Tidak ada kategori di luar 9 nilai; total 138.

## Sebaran satuan penyajian
- `botol`: 1 observasi
- `gelas`: 48 observasi
- `porsi`: 45 observasi
- `paket`: 8 observasi
- `buah`: 12 observasi
- `potong`: 24 observasi
- Harga selalu bilangan bulat Rupiah > 0. `normalized_price = observed_price_idr` dan `normalized_unit = original_unit`; **tidak ada** konversi ke per 100 g/berat.
- `portion_weight_g` = `NULL` untuk semua menu (tidak diukur); `serving_description` mengikuti nama menu sumber.
- `menu_form`: `PAKET_LENGKAP` untuk MAKANAN_LENGKAP, `KOMPONEN_TUNGGAL` untuk kategori lain; `OTHER`/`UNKNOWN` tidak terpakai karena semua item dapat dikategorikan.

## Sebaran warung & wilayah
- DEPOT NASI PECEL BU SUL: 29 menu
- Nasi Pecel & Soto Bu Siti, Buluh: 11 menu
- Warung 46 Soto Ayam Dan Gado Gado: 15 menu
- Warung Bento, Alun - Alun: 31 menu
- Warung Dama, Mangu Harjo: 23 menu
- Warung Nasi Pecel Mbk Sri: 15 menu
- Warung SORASEM: 14 menu
- Kabupaten Madiun: 15 observasi (Warung Nasi Pecel Mbk Sri — Wungu).
- Kota Madiun: 15 observasi (Warung 46 — Madiun Lor).
- `Belum dipastikan (Madiun)`: 108 observasi (halaman hanya menyebut "Madiun"; admin dapat melengkapi).

## Catatan kualitas
- Harga adalah harga publik/delivery; dapat berbeda dengan harga dine-in. Setiap baris diberi catatan agar admin memeriksa sebelum menaikkan status.
- Data tidak masuk SAW/biaya resep/GGL; seluruh tabel `market_*` terpisah dari `prices` dan tidak dibaca `engine_data`.
- Duplikasi antarwarung bukan duplikat (variasi harga dipertahankan); impor ulang baris yang sama dilewati (idempoten).
