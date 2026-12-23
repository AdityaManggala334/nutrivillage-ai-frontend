# 10 — Dokumentasi API

Semua endpoint admin berada di prefix `/api/v1` dan dilindungi `require_roles(UserRole.ADMIN)`. Tanpa token → 401; token user/petugas SPPG → 403. Daftar mesin: `artifacts/endpoint_api_5b323.csv`.

## Harga bahan (existing diperluas)
| Method & path | Fungsi | Catatan validasi |
|---|---|---|
| `GET /admin/prices` | Daftar harga + `ingredient_name` + metadata lengkap + `effective_status` | termasuk baris nonaktif dengan `is_active=false` |
| `POST /admin/prices` | Tambah harga | `price>0`, `price`/`unit` sebagai harga asli; server menghitung `original_*`, `normalized_*`; default `status=pending`, `verification_status=UNVERIFIED`; `source_date` tidak boleh masa depan; `expires_at=source_date+90` |
| `PATCH /admin/prices/{id}` | Ubah harga/metadata/status | field normalized tidak diterima; jika `price`/`unit` sama dengan tersimpan tidak konversi ganda; approval butuh normalized kg/liter |
| `POST /admin/prices/{id}/verify` | `{status, verification_status?, note?}` | status harus approved/rejected; approved tanpa `verification_status` → `REVIEWED`; rejected → `REJECTED`; approval memicu `hitung_gizi_semua_menu` (perilaku existing) |
| `DELETE /admin/prices/{id}` | Nonaktifkan | soft: `is_active=false`, `status=rejected`, histori `deactivated`; baris tetap |
| `GET /admin/scraped-prices` | Daftar 105 baris SISKAPERBAPO + normalisasi & status | existing + field baru |
| `POST /admin/scraped-prices/{id}/verify` | Approve/reject scraped | sinkron ke `prices` dengan metadata; paket 400 gr/dos→kg |
| `POST /admin/scraped-prices/refresh` | Ambil data SISKAPERBAPO | existing; dapat 403 bila CSRF sesi tidak ditangani |

## Harga makanan siap santap (baru)
| Method & path | Fungsi |
|---|---|
| `GET/POST /admin/market-vendors`, `PATCH/DELETE /admin/market-vendors/{id}` | CRUD/nonaktifkan warung; `vendor_type` hanya `WARUNG_MAKAN`; duplikat nama+lokasi 409 |
| `GET/POST /admin/market-menus`, `PATCH/DELETE /admin/market-menus/{id}` | CRUD/nonaktifkan menu; `menu_category` enum 9; duplikat per warung 409 |
| `GET/POST /admin/market-observations`, `PATCH/DELETE /admin/market-observations/{id}` | CRUD observasi; `observed_price_idr` bilangan bulat >0 ≤10.000.000; `original_unit` penyajian (`porsi/paket/gelas/botol/potong/buah/bungkus`); satuan massa ditolak 422; status `NOT_AVAILABLE` ditolak untuk baris observasi (dipakai di menu); DELETE → REJECTED + histori |
| `GET /admin/market-observations/{id}/history` | Histori status append-only |

## Contoh
`POST /api/v1/admin/market-observations`
```json
{"market_menu_id": 1, "observed_price_idr": 9000, "original_unit": "porsi", "source_name": "MenuKuliner.net", "source_url": "https://...", "source_type": "PUBLIC_WEB_AGGREGATOR", "source_date": "2026-12-15", "location": "Caruban"}
```
Respons 201 memuat `normalized_price=9000`, `normalized_unit="porsi"`, `verification_status="UNVERIFIED"`, `expires_at="2027-03-15"`, `vendor_type="WARUNG_MAKAN"`.

Kode error: 401 tanpa token; 403 non-admin; 404 tidak ditemukan; 409 duplikat; 422 validasi (harga, satuan, tanggal masa depan, kategori/status tidak sah, approval tanpa normalisasi).
