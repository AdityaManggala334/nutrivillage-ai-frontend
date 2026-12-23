# 04 — Audit E3: 13 Data Gagal Normalisasi

Artefak: `artifacts/e3_failed_normalization_13.csv`.

| Kelompok | Jumlah | Contoh | Dasar konversi |
|---|---:|---|---|
| Non-pangan (kayu/besi/triplek) | 7 | Besi Beton 6–12 mm (`Btg`), KAYU BALOK MERANTI (`Btg`), Papan Meranti (`Lembar`), TRIPLEK (`lembar`) | Tidak ada — bukan bahan pangan, satuan batang/lembar tanpa berat |
| Pangan satuan tak terukur | 6 | Daging Ayam Kampung (`ekor`), Garam Beryodium Bata (`Buah`), Indomie Rasa Kari Ayam (`Bungkus`) | Tidak ada berat/isi terbukti di data sumber |

## Kesimpulan
- Pesan `normalization_note` sudah benar: harga asli disimpan, `normalized_price`/`normalized_unit` NULL, tidak ada asumsi 1 buah = X gram.
- **Tidak ada perubahan** pada 13 baris ini: tidak ada bukti berat/isi yang dapat dilacak sehingga konversi tidak dipaksakan. Admin dapat memperbaikinya lewat tombol **Perbaiki** di `/admin/harga` bila menemukan satuan berbasis berat/isi (mis. `400 gr/dos`), dan baris tetap UNVERIFIED sampai diverifikasi.
- Tombol Setujui dinonaktifkan untuk baris yang belum terkonversi ke kg/liter, sehingga tidak ada harga tak terukur yang lolos ke mesin.
