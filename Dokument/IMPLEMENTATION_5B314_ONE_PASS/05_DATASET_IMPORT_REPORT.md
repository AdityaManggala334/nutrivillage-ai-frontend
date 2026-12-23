# 05 — Dataset Import Report

## Log dan batch
- Dry-run: preflight OK, 11 file baseline valid; DB hash tidak berubah (lihat `logs/dry_run.log`).
- Apply berhasil; batch terakhir UUID `5` batch count 5; log lengkap: `logs/import_apply.log`.
- Idempotensi: import ulang tidak menggandakan baris; jumlah final tetap 73/73/1314/120/625/73/10/74/79; batch log bertambah; legacy tetap 73 ingredients/57 recipes.

## Data final yang masuk
| Entitas | Jumlah |
|---|---:|
| ingredients final (BP0001–BP0073) | 73 |
| nutrition_facts final | 73 |
| nutrition_attribute_status | 1314 |
| recipes final | 120 |
| recipe_ingredients final | 625 |
| prices final | 73 |
| local_production_records | 10 |
| seasonal_evidence | 74 |
| allergen_final_evidence | 79 |
| ingredient_id_map | 73 |
| recipe_id_map | 120 |

## File yang tidak diimpor sebagai data aktif
- `04b_resep_kandidat_perubahan.csv` (9 kandidat NHR), arsip 09/10/11 deprecated, README/referensi.
- Import tidak mengubah baris legacy.

## Selisih angka direct-serving
File final aktual memiliki **17** menu `DIRECT_SERVING_NO_RECIPE_REQUIRED` (15 kategori buah + M01/M02 susu UHT plain), bukan 20 seperti disebut sebagian dokumen sebelumnya. Angka 17 dipakai sesuai file final; dokumen lama perlu dikoreksi. Semua 120 menu memiliki klasifikasi di `01_master_hidangan.csv` final; 04c yang disebut README tidak ada (caveat).