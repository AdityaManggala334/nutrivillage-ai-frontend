# 07 — Kamus Data Teknis (Field Formulir dan Rancangan Penyimpanan)

Status: **RANCANGAN TEKNIS — TIDAK ADA SKEMA/DB DIUBAH** | Artefak: `artifacts/survey_data_dictionary.csv` | Rujukan: `06_FIELD_SURVEY_FORM.md`, laporan 5B.3.22

## 1. Tujuan dan batas
Menetapkan nama field formulir, tipe, nilai diizinkan, aturan validasi, dan pemetaan ke rancangan entitas `market_*` agar implementasi nanti konsisten. Tidak ada tabel baru, migration, atau perubahan DB pada stage ini (lihat DEC-04).

## 2. Dua lapis field
1. **Field formulir (A–G)** — diisi manusia sesuai `06_FIELD_SURVEY_FORM.md`.
2. **Field sistem/turunan** — dibuat sistem saat entri/verifikasi: `observation_id`, `vendor_id`, `wilayah_operasional`, `source_reference`, `effective_status`, `correction_of_observation_id`, `created_at`, `updated_at`. Field ini bukan isian lapangan dan dijelaskan di `survey_data_dictionary.csv` bagian TEKNIS.

## 3. Ringkasan field formulir menurut bagian
| Bagian | Field | Tipe | Wajib di formulir | Nullable | Nilai diizinkan / aturan |
|---|---|---|---|---|---|
| A | `observation_code` | teks unik (maks 40) | Ya | Tidak | unik; kode lapangan |
| A | `survey_date` | DATE | Ya | Tidak | valid, tidak di masa depan |
| A | `survey_time` | TIME | Ya | Tidak | HH:MM WIB |
| A | `enumerator_code` | teks (maks 24) | Ya | Tidak | kode anonim |
| A | `observation_method` | enum | Ya | Tidak | OBSERVASI_LANGSUNG, WAWANCARA_SINGKAT, DOKUMENTASI_DAFTAR_HARGA, KOMBINASI, BUKTI_TRANSAKSI, LAINNYA |
| B | `vendor_code` | teks unik (maks 40) | Ya | Tidak | unik per warung-lokasi |
| B | `vendor_name` | teks (maks 160) | Tidak | Ya | nama usaha apa adanya |
| B | `vendor_type` | enum | Ya (preprinted) | Tidak | hanya `WARUNG_MAKAN` |
| B | `kabupaten_kota` | enum | Ya | Tidak | KABUPATEN_MADIUN, KOTA_MADIUN |
| B | `kecamatan` | teks (maks 96) | Ya | Tidak | sesuai lokasi |
| B | `desa_kelurahan` | teks (maks 96) | Tidak | Ya | bila tersedia |
| B | `location_description` | teks (maks 255) | Tidak | Ya | tanpa data pribadi |
| C | `vendor_menu_name` | teks (maks 160) | Ya | Tidak | nama asli |
| C | `standardized_menu_name` | teks (maks 120) | Tidak | Ya | opsional |
| C | `menu_category` | enum 9 nilai | Ya | Tidak | daftar lengkap di bagian 4 |
| C | `menu_description` | teks (maks 255) | Ya | Tidak | faktual |
| C | `package_components` | teks/JSON | Tidak | Ya | hanya bila diketahui |
| D | `observed_price_idr` | integer | Ya | Tidak | > 0, bulat |
| D | `price_unit` | enum | Ya | Tidak | PER_PORSI, PER_POTONG, PER_BUAH, PER_BUNGKUS, PER_GELAS, PER_BOTOL, PER_PAKET, LAINNYA |
| D | `price_condition` | enum | Ya | Tidak | NORMAL, PROMO, CONDITIONAL, UNKNOWN |
| D | `observed_at` | DATE | Ya | Tidak | valid; `observed_at` <= `survey_date` |
| E | `portion_name` | teks (maks 80) | Ya | Tidak | faktual |
| E | `portion_description` | teks (maks 255) | Ya | Tidak | faktual; ukuran dicatat |
| E | `item_count` | integer | Kondisional | Ya | >= 1 atau NULL; dilarang 0 |
| E | `portion_weight_g` | numeric | Tidak | Ya | > 0 atau NULL; dilarang 0; jangan ditaksir dari foto |
| E | `weight_measurement_method` | enum | Ya | Tidak | TIMBANGAN_LANGSUNG, LABEL_PENJUAL, TIDAK_DIUKUR, LAINNYA |
| F | `evidence_type` | enum | Ya | Tidak | FOTO_PAPAN_MENU, FOTO_MENU, CATATAN_OBSERVASI, STRUK, DOKUMENTASI_HARGA, LAINNYA |
| F | `evidence_reference` | teks (maks 255) | Ya | Tidak | referensi internal; bukan URL publik |
| F | `evidence_date` | DATE | Ya | Tidak | valid; tidak di masa depan |
| F | `privacy_review_status` | enum | Ya | Tidak | PENDING, CLEAR, REDACTED, REJECTED |
| G | `verification_status` | enum | Ya (awal `UNVERIFIED`) | Tidak | UNVERIFIED, REVIEWED, VERIFIED, REJECTED |
| G | `verifier_code` | teks (maks 24) | Kondisional | Ya | wajib bila REVIEWED/VERIFIED/REJECTED; berbeda dari enumerator kecuali pengecualian tercatat |
| G | `verification_date` | DATE | Kondisional | Ya | wajib bila REVIEWED/VERIFIED/REJECTED; tidak di masa depan |
| G | `rejection_reason` | enum | Kondisional | Ya | wajib bila REJECTED; selain itu kosong |
| G | `notes` | teks | Tidak | Ya | bebas tanpa data pribadi |

## 4. Daftar nilai kategori menu (9)
`MAKANAN_LENGKAP`, `MAKANAN_POKOK`, `LAUK_HEWANI`, `LAUK_NABATI`, `SAYURAN`, `BUAH`, `MAKANAN_RINGAN`, `MINUMAN`, `OTHER`.

Aturan: paket lengkap (mis. nasi + lauk + sayur dalam satu harga) → `MAKANAN_LENGKAP`, jangan dipecah menjadi kategori komponen dengan harga yang sama. Harga komponen individual hanya dicatat bila memang dijual terpisah dengan harga sendiri.

## 5. Aturan NULL dan nilai tidak diketahui
- `portion_weight_g` tidak diketahui = **NULL**; jangan 0; jangan menaksir dari foto.
- `item_count` tidak dapat dihitung = **NULL** dengan penjelasan di `notes`; dilarang 0.
- `vendor_name`, `desa_kelurahan`, `location_description`, `standardized_menu_name`, `package_components` boleh NULL.
- `verification_status` tidak boleh diisi nilai turunan (`EXPIRED`) atau status tampilan (`NOT_AVAILABLE`).
- **Jangan** mengubah NULL menjadi 0, `UNKNOWN` menjadi `SAFE`, atau data tidak diketahui menjadi perkiraan.

## 6. Enam status: penyimpanan, status efektif, dan status tampilan
| Konsep | Nilai | Disimpan? | Arti |
|---|---|---|---|
| Status baris observasi | UNVERIFIED | Ya | Baru dicatat/dikembalikan; belum diperiksa verifikator |
| Status baris observasi | REVIEWED | Ya | Sudah diperiksa/diterima pemeriksaan dasar oleh verifikator; belum memenuhi kriteria VERIFIED |
| Status baris observasi | VERIFIED | Ya | Memenuhi kriteria verifikasi independen (bukti, konsistensi, privasi, pemisahan tugas) |
| Status baris observasi | REJECTED | Ya | Ditolak dengan alasan; tidak tampil publik, disimpan untuk audit |
| Status efektif (turunan) | EXPIRED | Tidak (dihitung) | Masa berlaku DEC-01 habis, atau warung tutup/menu berubah; hanya riwayat berlabel |
| Status tampilan | NOT_AVAILABLE | Tidak | Tidak ada observasi layak untuk lokasi/kelompok tersebut; ditampilkan sebagai "Belum tersedia" |

Status `NOT_AVAILABLE` bukan status baris observasi; `EXPIRED` dihitung dari `observed_at`/penutupan dan tidak menimpa `verification_status`. Penjelasan transisi lengkap ada di `10_VERIFICATION_SOP.md`.

## 7. Pemetaan ke entitas rancangan 5B.3.22
| Field formulir | Entitas tujuan (rancangan) | Catatan |
|---|---|---|
| A (`observation_code`, `survey_date`, `survey_time`, `enumerator_code`, `observation_method`) | `market_price_observations` | Kolom tambahan saat entri |
| B (`vendor_code`, `vendor_name`, `vendor_type`, `kabupaten_kota`, `kecamatan`, `desa_kelurahan`, `location_description`) | `market_vendors` | `vendor_code` dipetakan ke `vendor_id` sistem; `source_reference` diisi sistem |
| C (`vendor_menu_name`, `standardized_menu_name`, `menu_category`, `menu_description`, `package_components`) | `market_menus` (+ `market_menu_components` bila komponen terstruktur) | `menu_category` 9 nilai |
| D (`observed_price_idr`, `price_unit`, `price_condition`, `observed_at`) | `market_price_observations` | Harga aktual, bukan harga bahan |
| E (`portion_name`, `portion_description`, `item_count`, `portion_weight_g`, `weight_measurement_method`) | `market_price_observations` | NULL diizinkan untuk berat/item_count |
| F (`evidence_type`, `evidence_reference`, `evidence_date`, `privacy_review_status`) | `market_price_evidence` | Bukti privat; akses terbatas |
| G (`verification_status`, `verifier_code`, `verification_date`, `rejection_reason`, `notes`) | `market_price_observations` + `market_price_status_history` | Riwayat status untuk audit |
| Turunan | `wilayah_operasional` | KABUPATEN_MADIUN/KOTA_MADIUN → `MADIUN_LOCAL`; asal administratif tetap disimpan |

Catatan: nama kolom fisik final dan DDL belum ditetapkan; pemetaan ini mengikuti rancangan laporan 5B.3.22 dan menunggu persetujuan DEC-04. Jangan menganggap tabel sudah ada di DB aktif (saat ini belum ada).

## 8. Nama yang tidak berubah
Field/konsep inti 5B.3.22 (`market_vendors`, `market_menus`, `market_price_observations`, `market_price_evidence`, `market_price_status_history`, `market_menu_components`) tetap menjadi acuan; stage ini hanya menetapkan lapis formulir dan nilai kategori yang dipersempit sesuai kebijakan pengguna.
