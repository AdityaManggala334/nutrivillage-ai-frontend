# 10 — Implementasi Admin `/admin/harga`

## Backend & route Next
- `PATCH /api/v1/admin/scraped-prices/{id}` + route Next `app/api/admin/scraped-prices/[id]/route.ts` (admin-only; validasi Zod harga/satuan/catatan; backend menormalkan ulang dan mempertahankan UNVERIFIED; baris approved 409).
- `GET /api/v1/admin/prices/{id}/history` + route Next `app/api/admin/prices/[id]/history/route.ts` (admin-only).
- `PATCH/DELETE /api/admin/prices/[id]` existing tetap: edit memicu hitung ulang biaya bila harga approved berubah; DELETE soft-delete (status REJECTED, `is_active=false`, histori ditambah) dan hitung ulang bila sebelumnya approved.

## UI
- `admin-scraped-prices.tsx`:
  - Kolom Satuan menampilkan `normalization_note`; kolom Harga menampilkan hasil normalisasi (`Rp X / kg`) atau penanda "Belum terkonversi".
  - Tombol **Perbaiki** untuk baris non-approved membuka dialog (harga, satuan asli, catatan) → `PATCH` → toast + refresh daftar; membantu memperbaiki gagal normalisasi (mis. `Buah` → `400 gr/dos`) tanpa mengubah status menjadi approved.
  - Tombol **Setujui** dinonaktifkan untuk baris belum terkonversi dengan penjelasan tooltip.
- `admin-price-actions.tsx`:
  - Tombol **Riwayat** (semua status) membuka dialog riwayat (aksi, waktu, harga/satuan, status, sumber, tanggal catat) dari `price_history`; tetap tersedia untuk baris approved/non-approved.
  - Verifikasi Setujui/Tolak existing dipertahankan.
- `/admin/harga` tetap menggabungkan tabel Harga Pasar SISKAPERBAPO dan Harga Pangan (master), tanpa menambah halaman baru.

## Bukti browser (admin login)
- `/admin/harga`: 105 baris pasar; pencarian "Garam Beryodium Bata" menampilkan "Belum terkonversi" + tombol Perbaiki; dialog "Perbaiki Harga Pasar" terbuka (harga 1.000, satuan Buah); dialog "Riwayat Perubahan Harga" menampilkan entri `new` 22 Des 2026 untuk BUNCIS Rp10.750/kg.
- Screenshot: `screenshots/desktop_admin_harga_perbaiki_normalisasi.png`, `desktop_admin_harga_dialog_perbaiki.png`, `desktop_admin_harga_dialog_riwayat.png`, `mobile_admin_harga.png`.
