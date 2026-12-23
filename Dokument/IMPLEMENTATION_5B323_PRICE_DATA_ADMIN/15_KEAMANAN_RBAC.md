# 15 — Keamanan & RBAC

## Kontrol akses
- Seluruh endpoint `/api/v1/admin/prices`, `/api/v1/admin/scraped-prices`, `/api/v1/admin/market-*` memakai `AdminDep = Depends(require_roles(UserRole.ADMIN))`.
- Hasil uji: tanpa token **401**; token `user` dan `petugas_sppg` **403**; token admin **200/201**; Next route handler juga menolak non-admin 403 (diuji sesi SPPG) dan tanpa sesi 401.
- Tidak ada endpoint publik baru untuk harga siap santap; data belum diverifikasi tidak diekspos ke pengguna umum.

## Validasi & keamanan data
- Harga bahan: `price > 0`; approval hanya bila `normalized_unit ∈ {kg, liter}`; satuan tak terukur disimpan harga asli + normalized NULL dan ditolak saat approval; `source_date` tidak boleh masa depan; normalized dihitung server dari harga asli (input normalized dari klien tidak diterima).
- Siap santap: `vendor_type` hanya `WARUNG_MAKAN` (pattern Pydantic); `menu_category` enum 9; `observed_price_idr` bilangan bulat >0 ≤10.000.000; satuan massa/volume/100g ditolak; `source_date` tidak boleh masa depan; duplikat nama+lokasi (vendor) / nama menu per vendor → 409.
- Tidak ada hard delete: `DELETE` prices = `is_active=false` + `status=rejected` + histori; `DELETE` observasi = `REJECTED` + histori; `DELETE` vendor/menu = `is_active=false`. Riwayat status append-only.
- SQL memakai ORM/parameter binding; tidak ada string SQL dari input pengguna; error validasi FastAPI dibersihkan dari field sensitif (existing).
- Tautan sumber di UI memakai `rel="noreferrer"`; tidak ada PII (nama pemilik/telepon/NIK) yang dikumpulkan — hanya nama usaha & alamat usaha.
- Backup + SHA256 + verifikasi restore sebelum migrasi; migrasi diuji di salinan; test DB guard tetap aktif dan tidak diubah.
- Tidak ada commit/push/deploy, tidak ada perubahan konfigurasi rahasia produksi, tidak ada penghapusan data historis.

## Keterbatasan
- Endpoint admin baru belum memiliki rate limit tambahan (hanya dapat diakses admin terautentikasi).
- Bukti foto/struk belum diunggah; sumber hanya URL + catatan.
