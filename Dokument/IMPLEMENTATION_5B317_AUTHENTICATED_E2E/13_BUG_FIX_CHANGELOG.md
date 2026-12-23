# 13 — Bug Fix Changelog

- Stage 5B.3.17: **tidak ada perubahan source code backend/frontend**; fokus pada E2E terautentikasi, API authorization, verifikasi regresi. Tidak ada bug aplikasi baru yang ditemukan dan diperbaiki pada stage ini.
- Perubahan data: 1 akun uji sementara + profile + 1 family member + 1 recommendation + 1 history entry (test data, bukan bug).
- Catatan path pengujian: `/admin/users` dan `/admin/prices` bukan path yang benar (404); path aktual `/api/v1/users` (admin) dan endpoint market memiliki prefix sendiri. Ini kesalahan probe test, bukan defect aplikasi.
- Perubahan Stage 5B.3.16 (tetap): schema API additive dan frontend status resep (lihat laporan Stage 5B.3.16).