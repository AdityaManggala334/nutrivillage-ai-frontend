# 05 — Data Ternormalisasi

Artefak: `artifacts/data_ternormalisasi_5b323.csv` (390 baris). Ringkasan: **377 berhasil**, **13 tidak terkonversi**.

## Aturan yang diterapkan (`app/services/price_normalization.py`)
1. Selalu mulai dari `original_price` + `original_unit`; `normalized_price` tidak pernah menjadi input normalisasi (mencegah konversi ganda).
2. Massa → per **kg** (`kg`, `g/gram/gr`, `ons`, `kwintal`, satuan kemasan berukuran seperti `400 gr/dos`); volume → per **liter** (`liter/l/ltr`, `ml`, `1 liter`).
3. **Tidak ada asumsi densitas 1 g/ml**: liter tidak diubah menjadi kg.
4. Satuan hitung tanpa berat/isi (`Buah`, `ekor`, `bungkus`, `lembar`, `Btg`, `ikat`, dll.) → `normalized_price=NULL`, `normalized_unit=NULL`, `normalization_note` berisi alasan; harga asli tetap disimpan.
5. Ukuran kemasan 0/kosong tidak dibagi (cegah bagi nol); data tetap tersimpan.
6. Decimal dengan kuantisasi 4 desimal (ROUND_HALF_UP); harga asli 2 desimal.
7. Makanan siap santap: rupiah bulat per unit penyajian (`porsi/paket/gelas/botol/potong/buah/bungkus`); satuan berat/volume seperti `gram`/`100g` ditolak 422; tidak pernah dikonversi ke per 100 g.

## Contoh hasil nyata
| Domain | Item | Harga asli | Hasil normalisasi | Catatan |
|---|---|---|---|---|
| Bahan | Susu Bubuk Indomilk `400 gr/dos` | Rp44.000 | Rp110.000,0000/kg | `400 g = 0,4 kg` |
| Bahan | Susu Bubuk Bendera `400 gr/dos` | Rp48.500 | Rp121.250,0000/kg | sama |
| Bahan | Susu Kental Manis `370 gr/kl` | Rp12.125 | Rp32.770,2703/kg | 370 g |
| Bahan | Minyak Goreng Kemasan Premium `1 liter` | Rp22.000 | Rp22.000,0000/liter | tanpa densitas → tidak ke kg |
| Bahan | Beras Medium `kg` | Rp13.175 | Rp13.175,0000/kg | identitas |
| Bahan | Garam Beryodium Bata `Buah` | Rp1.000 | `NULL` | harga asli disimpan; tidak dapat dikonversi |
| Bahan | Daging Ayam Kampung `ekor` | Rp56.250 | `NULL` | harga asli disimpan |
| Siap santap | Nasi Pecel `porsi` | Rp6.500 | Rp6.500/porsi | tidak ke per 100 g |
| Siap santap | Es Teh `gelas` | Rp3.000 | Rp3.000/gelas | per penyajian |

## Sebaran hasil
- `scraped_prices`: 92 berhasil (kg 87, liter 5), **13 tidak terkonversi** (satuan `ekor`, `Buah`, `Bungkus`, `Btg`, `Lembar`).
- `prices`: 147 baris memiliki `original_price`; 147 memiliki `normalized_price` (seluruhnya kg/liter); baris LEGACY tidak diberi `source_date` palsu.
- `market_price_observations`: 138/138 berhasil per unit penyajian; tidak ada unit massa/volume.
- Uji unit & integrasi membuktikan edit form dengan nilai sama tidak memicu konversi ganda (`400 gr/dos` tetap `original_unit`, `normalized_price=100000`).
