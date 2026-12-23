# 07 — Model Data Konseptual

Status: **VERIFIED (desain)** | Tidak ada migration/schema yang dibuat pada DB aktif.

## Ringkasan entitas baru (domain terpisah, prefix `market_`)
| Entitas | Peran | Kunci & relasi | Sifat |
|---|---|---|---|
| `market_vendors` | Penyedia makanan yang diamati | PK `vendor_id`; 1–N ke menu | Master; dapat dinonaktifkan, tidak dihapus keras |
| `market_menus` | Menu yang dijual penyedia | PK `market_menu_id`; FK `vendor_id`; opsional FK `recipe_mapping_id` → `recipes.id` | Master + mapping berbukti |
| `market_menu_components` | Komponen paket (opsional-normalisasi) | PK `component_id`; FK `market_menu_id` | Opsional; NULL bila komponen tidak diketahui |
| `market_price_observations` | Satu pengamatan harga | PK `observation_id`; FK `market_menu_id`, FK `evidence_reference`, FK self `correction_of_observation_id` | **Append-only**; koreksi = baris baru |
| `market_price_evidence` | Bukti (foto/struk/catatan) | PK `evidence_id`; ref tersimpan privat + sha256 | Tidak menyimpan data pribadi berlebih |
| `market_price_status_history` | Audit transisi status | PK `history_id`; FK `observation_id` | **Append-only** |

## Prinsip model
1. **Tidak mencampur dengan tabel `prices`/bahan**: `prices` terikat `ingredient_id NOT NULL`; harga siap santap adalah domain berbeda dengan entitas penyedia/menu/observasi.
2. **Satu pengamatan = satu baris**: tidak menimpa histori; observasi terbaru tidak menimpa observasi lama. Harga yang diperbarui = observasi baru.
3. **Tidak ada hard delete**: penolakan/kedaluwarsa/penonaktifan melalui status; audit tetap.
4. **Status ganda dengan invarian**: `verification_status ∈ {UNVERIFIED, REVIEWED, VERIFIED, REJECTED}`; `price_status ∈ {UNVERIFIED, REVIEWED, VERIFIED, REJECTED, EXPIRED}`; selalu `price_status = verification_status` atau `price_status = EXPIRED` (dengan verification_status VERIFIED/REVIEWED). `NOT_AVAILABLE` tidak disimpan sebagai baris.
5. **Asal wilayah tidak ditimpa**: `kabupaten_kota` (asli) + `wilayah_operasional` (turunan); tidak ada penggabungan yang menghapus asal.
6. **NULL dipertahankan**: `portion_weight_g`, `standardized_menu_name`, `recipe_mapping_id`, `package_components` boleh NULL; validasi menolak 0 untuk berat yang "tidak diketahui".
7. **Mapping opsional & berbukti**: `recipe_mapping_id` hanya bila `mapping_status = VERIFIED_MATCH`; selain itu NULL.
8. **Privasi**: bukti disimpan di penyimpanan terbatas dengan hash dan status redaksi; kolom teks bebas tidak untuk data pribadi.
9. **Tanpa kemiripan nama**: tidak ada kolom/aturan yang menggabungkan menu hanya berdasarkan kemiripan nama; pengelompokan memakai identitas menu + atribut pembanding eksplisit.

## Invarian validasi (ringkas)
- `observed_price_idr` bilangan bulat > 0; `observed_at` ≤ tanggal pencatatan (bukan masa depan).
- `vendor_menu_name`, `serving_description`/`portion_description`, `source_reference`, `evidence_reference` tidak boleh kosong.
- Menu paket harus `menu_form ∈ {PAKET_LENGKAP, PAKET_SEBAGIAN}`; komponen tunggal `KOMPONEN_TUNGGAL`.
- Transisi status hanya melalui daftar transisi (lihat `10_PRICE_VERIFICATION_POLICY.md`); setiap perubahan dicatat di history.
- `recorded_by` dan `changed_by` diisi server dari token, bukan dari body.

## Kebutuhan migration di masa depan (belum dilakukan)
- Implementasi memerlukan migration **aditif** (tabel baru + index; tanpa mengubah tabel lama) setelah persetujuan DEC-04. Tidak ada perubahan schema yang dilakukan pada stage ini.
