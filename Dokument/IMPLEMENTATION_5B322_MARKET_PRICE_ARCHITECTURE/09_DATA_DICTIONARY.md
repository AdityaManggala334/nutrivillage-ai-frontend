# 09 — Kamus Data

Status: **VERIFIED (desain)** | Kamus lengkap: `artifacts/data_dictionary.csv`

## Ringkasan tabel & field kunci
| Entitas | Field wajib utama | Field opsional (NULL diizinkan) | Catatan |
|---|---|---|---|
| market_vendors | vendor_id, vendor_name, vendor_type, kabupaten_kota, wilayah_operasional, source_reference, verification_status, vendor_status, created_at, updated_at | kode_wilayah, kecamatan, desa_kelurahan, address | Asal administratif wajib; alamat hanya lokasi usaha |
| market_menus | market_menu_id, vendor_id, vendor_menu_name, menu_category, menu_form, serving_description, mapping_status, verification_status, first_observed_at, last_observed_at | standardized_menu_name, package_components, portion_weight_g, portion_weight_basis, recipe_mapping_id, mapping_evidence | Nama asli penjual wajib dipertahankan |
| market_menu_components | component_id, market_menu_id, component_role, component_name_raw | quantity_description | Opsional (paket) |
| market_price_observations | observation_id, market_menu_id, observed_price_idr, observed_at, observation_method, source_type, source_reference, portion_description, price_status, verification_status, evidence_reference, recorded_by, created_at, updated_at | portion_weight_g, notes, correction_of_observation_id | Append-only; harga >0 |
| market_price_evidence | evidence_id, evidence_type, file_reference, sha256, contains_personal_data, redaction_status | captured_at, captured_by | Redaksi wajib sebelum tampil |
| market_price_status_history | history_id, observation_id, to_status, reason, changed_at | from_status, evidence_reference, changed_by | Append-only |

## Enumerasi utama
- `vendor_type`: WARUNG_MAKAN, RUMAH_MAKAN, KANTIN_SEKOLAH, KANTIN_KAMPUS, PEDAGANG_KAKI_LIMA, KATERING, KANTIN_INSTANSI, PENYEDIA_MBG, PENYEDIA_LAINNYA, UNKNOWN.
- `menu_form`: KOMPONEN_TUNGGAL, PAKET_LENGKAP, PAKET_SEBAGIAN, UNKNOWN.
- `mapping_status`: UNMAPPED, CANDIDATE, VERIFIED_MATCH, REJECTED_DIFFERENT_COMPOSITION.
- `price_status`: UNVERIFIED, REVIEWED, VERIFIED, REJECTED, EXPIRED (NOT_AVAILABLE hanya status tampilan).
- `verification_status`: UNVERIFIED, REVIEWED, VERIFIED, REJECTED.
- `wilayah_operasional`: MADIUN_LOCAL, PROXY_JAWA_TIMUR, PROXY_LUAR_JAWA_TIMUR, UNKNOWN.
- `observation_method`: DIRECT_SURVEY, SELLER_PROVIDED, OFFICIAL_POSTER, PHONE_CONFIRMATION, PUBLIC_SOURCE, SECONDARY_SOURCE, OTHER.
- `source_type`: PRIMARY_SURVEY, SELLER_STATEMENT, OFFICIAL_DOCUMENT, PUBLIC_WEB, SECONDARY_PUBLICATION.

## Aturan tipe & NULL
- `portion_weight_g`: NULL bila tidak ditimbang/diketahui; tidak boleh 0.
- `observed_price_idr`: bilangan bulat rupiah > 0.
- `observed_at`: tanggal; tidak boleh di masa depan.
- Semua timestamp konsisten satu zona waktu (usulan UTC di DB, ditampilkan WIB).
- `kabupaten_kota` tidak pernah diturunkan dari nama penyedia; diisi dari lokasi/verifikasi.
- Detail tipe, nullable, dan aturan per field ada di CSV (`entity,field,type,nullable,description,rule_or_allowed_values,notes`).
