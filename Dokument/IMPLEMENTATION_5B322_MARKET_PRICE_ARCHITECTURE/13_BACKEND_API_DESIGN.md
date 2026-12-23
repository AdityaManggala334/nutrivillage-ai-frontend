# 13 — Desain Konseptual API Backend

Status: **VERIFIED (desain saja)** — tidak ada endpoint yang dibuat/diubah pada stage ini.

## 1. Endpoint baca (publik/pengguna login)
| Method & path | Fungsi | Parameter utama |
|---|---|---|
| GET `/api/v1/market-prices/menus` | Daftar menu dengan ringkasan harga layak tampil | `wilayah_operasional` (default MADIUN_LOCAL), `kabupaten_kota`, `kecamatan`, `vendor_type`, `menu_category`, `menu_form`, `q`, `page`, `page_size`, `sort` |
| GET `/api/v1/market-prices/menus/{market_menu_id}` | Detail menu + penyedia + observasi layak + ringkasan sebanding | — |
| GET `/api/v1/market-prices/menus/{market_menu_id}/observations` | Riwayat observasi (termasuk EXPIRED berlabel; tanpa data internal sensitif) | `page`, `page_size`, `status`, `from`, `to` |
| GET `/api/v1/market-prices/observations/{observation_id}` | Detail satu observasi + sumber + status | — |
| GET `/api/v1/market-prices/summary` | Ringkasan rentang untuk kelompok sebanding | `standardized_menu_name`, `menu_form`, `wilayah_operasional`, `kabupaten_kota` |
| GET `/api/v1/market-prices/meta` | Daftar enum/taksonomi untuk filter UI | — |

## 2. Endpoint tulis (admin/data steward; butuh persetujuan RBAC DEC-05)
| Method & path | Fungsi | Catatan |
|---|---|---|
| POST `/api/v1/admin/market-prices/vendors` | Buat penyedia | Validasi; status awal UNVERIFIED |
| PATCH `/api/v1/admin/market-prices/vendors/{id}` | Perbarui metadata/status | Audit; tanpa hard delete |
| POST `/api/v1/admin/market-prices/menus` | Buat menu penyedia | Nama asli wajib |
| PATCH `/api/v1/admin/market-prices/menus/{id}` | Perbarui deskripsi/mapping/status | Mapping wajib bukti |
| POST `/api/v1/admin/market-prices/observations` | Catat observasi baru | Append-only; validasi ketat |
| POST `/api/v1/admin/market-prices/observations/{id}/transitions` | Transisi status | Body: `to_status`, `reason`, `evidence_reference` |
| POST `/api/v1/admin/market-prices/evidence` | Unggah/daftarkan bukti | Metadata + hash; redaksi |
| GET `/api/v1/admin/market-prices/review-queue` | Antrean tinjauan | Untuk peninjau/verifikator |

## 3. Kontrak respons (ringkas)
- Menu detail mengembalikan: menu (nama asli, nama standar, kategori, bentuk, deskripsi porsi, berat/null), vendor (nama, jenis, kab/kota, kecamatan, wilayah_operasional), `price_display`: `{ state: "AVAILABLE"|"NOT_AVAILABLE", observations: [...], range: {min_idr,max_idr,count_vendors} | null }`.
- Setiap observasi publik: `observed_price_idr`, `observed_at`, `portion_description`, `portion_weight_g` (nullable), `price_status`, `vendor_name`, `vendor_type`, `kabupaten_kota`, `wilayah_operasional`, `source_reference` (versi publik aman), `observation_method`, catatan singkat.
- `range` hanya diisi bila ≥2 observasi sebanding; tidak ada field rata-rata/median pada rilis awal.
- Bila tidak ada observasi layak: HTTP 200 dengan `state = "NOT_AVAILABLE"` (bukan angka 0).

## 4. Pagination, filter, sorting, validasi
- Pagination: `page` ≥ 1, `page_size` default 20 maksimum 100; respons menyertakan `total`, `page`, `page_size`.
- Sorting: allowlist (`observed_at`, `observed_price_idr`, `vendor_name`, `updated_at`); arah `asc|desc`; default `observed_at desc`.
- Filtering: hanya parameter tervalidasi enum/tanggal/wilayah; nilai tak dikenal → 422.
- Validasi tulis: rupiah integer > 0; tanggal valid tidak masa depan; field wajib; panjang teks; tidak ada HTML/script; ID format UUID; duplikat eksak dideteksi dan ditandai (bukan dihapus otomatis).
- Rate limit untuk endpoint tulis/publik; pertimbangkan Redis pada infrastruktur produksi (warisan 5B.3.20).

## 5. Authorization
- Baca: publik (tanpa token) hanya data VERIFIED/REVIEWED (EXPIRED hanya riwayat berlabel); UNVERIFIED/REJECTED tidak pernah keluar di endpoint publik.
- Tulis & transisi: peran admin/data steward yang disetujui (DEC-05); petugas SPPG default baca-saja.
- Pemisahan pencatat vs verifikator diterapkan di service layer (DEC-02).
- Detail bukti mentah (file/URL penyimpanan) tidak pernah diekspos publik; hanya referensi/ringkasan yang aman.

## 6. Audit trail & privasi
- Semua perubahan tulis mencatat aktor (dari token), waktu, aksi; status historis append-only.
- Endpoint admin tidak mengembalikan data pribadi; unggahan bukti melewati pemeriksaan redaksi.
- Tidak ada endpoint yang memengaruhi rekomendasi/SAW; disarankan modul `market_prices` terpisah dari service rekomendasi.
