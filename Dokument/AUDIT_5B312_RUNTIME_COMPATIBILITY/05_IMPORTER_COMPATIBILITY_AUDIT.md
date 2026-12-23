# 05 — Importer Compatibility Audit

Tanggal: 2026-12-21T00:07:51

## Importer yang benar-benar digunakan
- `app/services/dataset_import.py` — fungsi `impor_teks`, `impor_berkas`, `_registry_bahan`, `_siapkan_bahan`, `_siapkan_harga`, `_siapkan_menu`, `_siapkan_musim`, `_siapkan_lokal`, `_siapkan_alergen`.
- `scripts/import_nutrivillage_dataset.py` — CLI `muat`, `main`; `BERKAS_WAJIB = (01_menu_komponen, 02_bahan_gizi, 03_resep_komponen, 04_harga_pangan, 05_akg, 10_antropometri_zscore)`.
- Endpoint impor admin memakai service yang sama (komentar modul `dataset_import.py`).

## Kontrak importer lama vs dataset final
| Aspek | Importer lama | Dataset final | Hasil |
|---|---|---|---|
| Nama logis | `01_menu_komponen`, `02_bahan_gizi`, `03_resep_komponen`, `04_harga_pangan`, `05_akg`, `06_musim_pangan`, `07_alergen_bahan`, `10_antropometri_zscore` | `01_master_hidangan`, `02_master_bahan_pangan`, `03_komposisi_gizi`, `04_resep_bahan`, `05_harga_bahan`, `06_ketersediaan_bahan_lokal`, `06b_ketersediaan_musiman`, `07_alergen_bahan`, `07b_alergen_komponen`, dll | Hanya prefix `07_alergen_bahan` dikenali; file wajib 01/02 tidak ada |
| ID bahan | `bahan_id` legacy B001, `gizi_id` | `id_bahan` BP0001–BP0073, `id_komposisi` KG_BPxxxx | Tidak ada mapping otomatis |
| ID menu/resep | `menu_id` (mis. M001) pada 01/03 | `id_hidangan` K01/H01/...; `id_resep` R_K01/... | Tidak dipetakan |
| Gizi | `02_bahan_gizi` kolom `kalori_kcal`, `protein_g`, dll; `value_status` | 03 `03_komposisi_gizi` 51 kolom + 03b per atribut | Header/nutrient mapping berbeda |
| Harga | `04_harga_pangan` `harga_per_kg`, `satuan`, `tanggal_data` | 05 `harga`, `satuan_harga`, `tanggal_harga`, `wilayah_operasional`, `eligibility_harga` | Kolom tidak cocok |
| Alergen | 07 by `nama_bahan`, `_pisah(alergen)` per `;`, set KANDIDAT/unverified | 07 by `id_bahan` multi-komponen + 07b 79 baris; status/kualitas/cross-contact | Kehilangan komponen/status |
| Musim | `06_musim_pangan` `nama_bahan`,`bulan_musim` → `month` 1-12 | 06b 74 baris kualitatif tanpa bulan numerik | Tidak dapat dipetakan langsung |
| Lokal | `_siapkan_lokal` dari baris harga | 06 observasi produksi, 9 tanpa FK | Bukti lokal tidak dibaca |

## Risiko
1. `impor_teks` menolak dataset sebelum parsing karena `01_menu_komponen` dan `02_bahan_gizi` tidak ada.
2. Jika adapter hanya mengganti nama file, `_registry_bahan` tetap kosong/error karena `bahan_id` dan `gizi_id` tidak ada; `harga_per_kg` None melanggar constraint `Price.price` non-null.
3. `_siapkan_alergen` menulis status `kandidat`/`unverified` dan dapat menghapus token sumber lama yang tidak ada dalam daftar baru; multi-alergen final dan `not_guaranteed_free` tidak dipertahankan.
4. Importer lama tidak tahu `QUARANTINED`, `DISPLAY_ONLY`, `eligibility`, `direct serving`, dan wilayah operasional; data dapat masuk tanpa batasan.

## Rekomendasi
Buat adapter/importer baru di Stage 5B.3.13 dengan pemetaan file, header, ID, status, dan child-table alergen; **jangan** mengubah nama/ID dataset final hanya untuk menyesuaikan importer lama.
