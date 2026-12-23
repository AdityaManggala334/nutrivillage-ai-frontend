# 07 — Data Tidak Dapat Digunakan & Alasannya

Artefak: `artifacts/data_tidak_dapat_digunakan_5b323.csv` (**70 baris**). Data **tidak dihapus**; tetap tersimpan sebagai data pasar/riwayat dengan alasan eksplisit.

## Kategori
1. **69 baris `scraped_prices` belum memiliki bahan master yang cocok** (termasuk komoditas non-pangan): semen, besi beton, paku, pupuk, kayu, triplek, gas elpiji, serta komoditas pangan tanpa padanan identitas (Beras Premium, Beras jagung pipilan kering, Minyak kemasan premium/Minyakita, Susu kental manis, Kedelai impor/lokal, Indomie, ikan bandeng/kembung/tuna/tongkol/cakalang, ketela pohon, kacang hijau, dll.). Tidak dipaksakan ke resep karena identitas/satuan berbeda.
2. **13 baris `scraped_prices` tidak dapat dikonversi** karena satuan tanpa berat/isi (`Buah`, `ekor`, `Bungkus`, `Btg`, `Lembar`); harga asli disimpan dalam satuan asli, `normalized_price/unit=NULL`, `normalization_note` diisi; baris ini tidak boleh di-approve untuk mesin (validasi 422).
3. **1 baris `prices` kedaluwarsa**: `Air` 3.2 liter bertanggal 2023-01-01 (`expires_at=2023-04-01`), status efektif `EXPIRED`; tetap disimpan sebagai riwayat, bukan harga terkini.
4. Baris berstatus `REJECTED` (1 baris `scraped_prices`) tidak dipakai; tetap tersimpan.

## Tidak ada data yang dihapus
- Tidak ada `DELETE` fisik pada `prices`, `scraped_prices`, `market_*`. Nonaktifkan = ubah status/`is_active` dan tambah histori.
- Total baris lama utuh: `prices` 147 (sebelum & sesudah), `scraped_prices` 105.
