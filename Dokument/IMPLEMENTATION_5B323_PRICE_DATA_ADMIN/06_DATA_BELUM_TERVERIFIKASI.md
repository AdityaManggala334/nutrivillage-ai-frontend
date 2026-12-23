# 06 — Data Belum Terverifikasi & Perlu Pemeriksaan Admin

Artefak:
- `artifacts/data_belum_terverifikasi_5b323.csv` — **291 baris status `UNVERIFIED`**.
- `artifacts/data_perlu_pemeriksaan_admin_5b323.csv` — **380 baris** (termasuk `REVIEWED` yang belum verifikasi independen/kedaluwarsa/tak terkonversi).

## Rincian status
| Domain | UNVERIFIED | REVIEWED | REJECTED | VERIFIED |
|---|---:|---:|---:|---:|
| `market_price_observations` (siap santap) | 138 | 0 | 0 | 0 |
| `scraped_prices` (bahan pasar) | 102 | 2 | 1 | 0 |
| `prices` (bahan) | 51 | 87 | 0 | 9 |
| **Total** | **291** | **89** | **1** | **9** |

- Tidak ada satu pun baris baru yang otomatis `VERIFIED`: importer memaksa `UNVERIFIED`; persetujuan admin lewat verifikasi menghasilkan minimal `REVIEWED` (VERIFIED hanya bila admin memilih eksplisit).
- 138 observasi siap santap perlu dicek: harga delivery vs dine-in, nama/porsi, lokasi Kabupaten/Kota untuk 108 baris yang halaman sumbernya hanya menyebut "Madiun", dan kategori menu hasil klasifikasi otomatis.
- 102 `scraped_prices` berstatus `UNVERIFIED`: 69 belum dipetakan ke bahan master (termasuk non-pangan), 33 terpetakan tetapi menunggu verifikasi admin; 13 di antaranya tidak dapat dikonversi.
- `REVIEWED` 87 di `prices` sebagian besar berasal dari backfill status lama (72 LEGACY approved, 13 FINAL reviewed, 2 scraped approved); 87 baris `REVIEWED` bukan berarti sudah diverifikasi independen. Satu baris (`Air`, 3.2 liter, 2023-01-01) berstatus efektif `EXPIRED` karena >90 hari dan tetap disimpan sebagai riwayat.
- Tindakan admin: buka `/admin/harga` (verifikasi harga bahan/SISKAPERBAPO) atau `/admin/harga-siap-santap` (Warung/Menu/Observasi), perbaiki metadata, ubah status; semua transisi tercatat di histori dan data tidak dihapus.
