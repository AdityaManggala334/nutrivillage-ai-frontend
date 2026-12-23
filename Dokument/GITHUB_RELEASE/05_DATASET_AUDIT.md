# 05 — Audit Dataset

## Lokasi & cakupan

- Sumber: `NEW/DatasetV2/NutriVillage_AI_Dataset_FINAL/`
- Disalin ke repository: `DatasetV2/NutriVillage_AI_Dataset_FINAL/`
- Dataset final tidak diubah isinya.
- Dataset uji/duplikat (`NutriVillage_AI_Dataset_FINAL_UJI/`, `NutriVillage_AI_Dataset_FINAL_UJI.zip`, `panganku.csv`) tidak diunggah karena bukan dataset final kanonik.

## Validasi CSV

Semua CSV dapat dibaca dengan Python `csv` (UTF-8-sig). Jumlah baris data:

| File | Baris data |
|---|---:|
| `01_master_hidangan.csv` | 120 |
| `02_master_bahan_pangan.csv` | 73 |
| `03_komposisi_gizi.csv` | 73 |
| `03b_status_nutrisi_per_atribut.csv` | 1314 |
| `04_resep_bahan.csv` | 625 |
| `04b_resep_kandidat_perubahan.csv` | 9 |
| `05_harga_bahan.csv` | 73 |
| `06_ketersediaan_bahan_lokal.csv` | 10 |
| `06b_ketersediaan_musiman.csv` | 74 |
| `07_alergen_bahan.csv` | 73 |
| `07b_alergen_komponen.csv` | 79 |
| `08_referensi_sumber_data.csv` | 13 |
| `arsip/09_nilai_gizi_hidangan_historis_uji_DEPRECATED.csv` | arsip deprecated |
| `arsip/10_estimasi_gizi_hidangan_uji_DEPRECATED.csv` | arsip deprecated |
| `arsip/11_estimasi_biaya_hidangan_uji_DEPRECATED.csv` | arsip deprecated |

`README_DATASET_FINAL.md` disertakan dan menyatakan status `PASS_WITH_CAVEATS`.

## Temuan

- README menyebut file `04c_katalog_hidangan_final.csv`, tetapi file tersebut **tidak ada** di folder final. Dataset tidak diubah; temuan dicatat agar tidak diklaim ada.
- Identitas ID utama konsisten dengan deskripsi README: 120 hidangan, 73 bahan, 625 baris resep-bahan, 73 harga, 73 alergen, 79 bukti komponen alergen, 13 referensi.
- `DatasetV2/NutriVillage_AI_Dataset_FINAL_UJI/` dan file zip terkait tidak diunggah karena merupakan dataset uji/duplikat, bukan dataset final.
