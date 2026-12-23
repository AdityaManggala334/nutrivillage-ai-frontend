# 15 — Hash and Integrity Report

Tanggal: 2026-12-21T00:16:42

Mode: **READ-ONLY ARCHITECTURE PLANNING**; tidak ada penulisan pada dataset final, dataset asli, database, source code, schema, migration, importer, API, frontend, recommender, atau commit Git.

## Hasil
- Dataset final sebelum vs sesudah: **True**; file 16 → 16; agregat SHA256 `6adc8730ac23b7922ab5583f5ad5e49ecaf385e1c3d3237fe39dc85425cefef7`.
- Dataset asli UJI sebelum vs sesudah: **True**; agregat SHA256 `ad2336ebf6bae1f3392319677ba515b5dc1bb1381bf3ba71a8541751e34d5c22`.
- Backend source aggregate: `d9fb8176c2c9d47010d68f0004cb4abed5f291a40cac38567e4908ca02c23c54` → `d9fb8176c2c9d47010d68f0004cb4abed5f291a40cac38567e4908ca02c23c54`; sama=True.
- Frontend source aggregate: `fd0a01bd6efe3a9cd6bfe8f5bc755390d68dcf637fc5d068b58bbbd9ed2979b1` → `fd0a01bd6efe3a9cd6bfe8f5bc755390d68dcf637fc5d068b58bbbd9ed2979b1`; sama=True.
- DB snapshot sebelum vs sesudah: **True**; SHA256 `6cf218ce8e05487b0647fde056abf6d0d9e748fc1a74f0eaf7083cbe49da7063` → `6cf218ce8e05487b0647fde056abf6d0d9e748fc1a74f0eaf7083cbe49da7063`; ukuran 712704 → 712704 byte. Jika berubah, berasal dari runtime aplikasi eksternal; audit tidak menulis DB.

## Hash dataset final
| File | Ukuran | SHA256 |
|---|---:|---|
| `01_master_hidangan.csv` | 123276 | `a1b3f3f5caa441a9532e38bd28f0f8658d64c697e2a5b3d6f8da914e3194da1f` |
| `02_master_bahan_pangan.csv` | 33285 | `be880d61f4c127e606f7d23cafb4762f0c103a501d2a90749a0a0f5ce6e0aeb2` |
| `03_komposisi_gizi.csv` | 41428 | `ce54b2252d18fd0b1fec9cb138563007d7bf5026ee4ffbb1b3d89737e07082c5` |
| `03b_status_nutrisi_per_atribut.csv` | 230477 | `ad8fe305f080e8556f9d4049792558a06e5c2ba37af1bc2fa2a34eeb1738b827` |
| `04_resep_bahan.csv` | 641802 | `f66724d02b8a802509ca7a6b65921a63cfa76aa2166b1c5e24b2739fe0e5e452` |
| `04b_resep_kandidat_perubahan.csv` | 5630 | `bddb9534ce1d684df063124d90b34fcee761d2fb7361ed12e84997efabeb7122` |
| `05_harga_bahan.csv` | 89101 | `c240f9a8114baf7ade406a8bda77e8c2d3298dc8a703670cee904286a33c2792` |
| `06_ketersediaan_bahan_lokal.csv` | 7835 | `5d88293d73c3a508a1b6f9f7c48e3664efd50d5f7a275eba8f2026ce08a154cd` |
| `06b_ketersediaan_musiman.csv` | 41042 | `9cdf3106db79759495cca27ac1f168498cedfbd4286d14bb1cebf3edf877e8ce` |
| `07_alergen_bahan.csv` | 76402 | `d77b5a8ac8b2b7b494bc0404c03be28640ac3b5a5c91eff736d92679efe7a8de` |
| `07b_alergen_komponen.csv` | 36601 | `deb390ac8945bb03c6deac99dd5a8beb55231fcb7a26890fb125f1cac2a4ce8e` |
| `08_referensi_sumber_data.csv` | 3537 | `5a26ecc275e48f5d692235a7829b204fbc8a2437780d5cc1cb140fb67143a6f7` |
| `README_DATASET_FINAL.md` | 4964 | `54f681b948a98ce0fc2f64b3fc2e6e635e5b93155a30f3c833f93fa9741d6dd7` |
| `arsip/09_nilai_gizi_hidangan_historis_uji_DEPRECATED.csv` | 60159 | `c7a9171042b9a6c683b109719de268f490e74880ba93a21ae8d1bd6e9fe42895` |
| `arsip/10_estimasi_gizi_hidangan_uji_DEPRECATED.csv` | 43454 | `65a591073ed3c02903c4a59fc90d0bbf6561f4aa969a67c4e1154532cfbda5cc` |
| `arsip/11_estimasi_biaya_hidangan_uji_DEPRECATED.csv` | 40221 | `7c60050d9d16a6df47dffdcf1bc8c572c9ad96de282f6a88d0e3c827d5a2298f` |

## Hash file inti UJI
| File | SHA256 | Sama |
|---|---|---|
| `01_master_hidangan.csv` | `122845cbf5a0b763458550b1a8e16a55dd6b986aa501155a09facd6b96910e61` | True |
| `02_master_bahan_pangan.csv` | `bbb9e8258348773ecebc2ae209444b2a4e668c41467973650d150237f5d5d102` | True |
| `03_komposisi_gizi.csv` | `bcb4f1580efa660d12efa53ba92d1d941f3612b042469144dcd980541dd14000` | True |
| `04_resep_bahan.csv` | `978b9b78d3cfa533f3a85fdd20614d90622abe93f5dc66a5a09674e6b879fcdb` | True |
| `05_harga_bahan.csv` | `d2288505277e8bcdc6394a17d6b28c3473b665a41627002d910983e47fd9a17f` | True |
| `06_ketersediaan_bahan_lokal.csv` | `f597473c296290b96470e75c5ba06277b8562b6c16ce49130aefa1bd3c651d75` | True |
| `07_alergen_bahan.csv` | `8fa9b8c60d30ed4c46fa7661f86840a83c92d5135f0934a14c949883db5c5f85` | True |

## Output
- 17 file laporan perencanaan di `Dokument/PLAN_5B313_DATABASE_INTEGRATION/`.
- Tidak ada perubahan dataset final/asli, database, source code, schema/ORM/migration/importer/API/frontend/recommender, atau commit Git.
