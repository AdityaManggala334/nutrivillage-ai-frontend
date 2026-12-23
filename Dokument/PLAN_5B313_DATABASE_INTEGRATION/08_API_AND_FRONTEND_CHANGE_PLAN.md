# 08 — API and Frontend Change Plan

Tanggal: 2026-12-21T00:16:42

## API response (rancangan, belum diubah)
- Tambahkan metadata kualitas/eligibility pada endpoint bahan, resep, rekomendasi, harga, lokal/musim, alergen: `status_kualitas`, `eligibility`, `alasan_eligibility`, `sumber`, `nilai_belum_tersedia`, `is_display_only`, `is_quarantined`, `cross_contact_status`, `not_guaranteed_free`, `direct_serving_category`, `wilayah_operasional`.
- Harga: bawa `status_verifikasi`, `wilayah_administratif`, `wilayah_operasional`, `eligibility_harga`; jangan tampilkan `PROXY_JAWA_TIMUR`/UNVERIFIED sebagai harga lokal terverifikasi.
- Nutrisi: response harus membedakan NULL/tidak tersedia vs 0; estimasi/unverified diberi label; bahan QUARANTINED tidak masuk kalkulasi produksi.
- Resep: bawa status B/C/D, eligibility, direct serving; rekomendasi/produk harus menolak/menandai resep D dan menampilkan resep B sebagai development dengan catatan.
- Alergen: bawa daftar komponen + status + cross-contact UNKNOWN + not_guaranteed_free; jangan mengirim array kosong tanpa penjelasan.
- Backward compatibility: field lama tetap dipertahankan; field baru nullable/default aman; endpoint schema perlu versi/dokumentasi.

## Frontend (rancangan)
- Komponen `recipe-detail.tsx`, `sppg-menu-detail.tsx`, kartu harga, kartu bahan, dan filter rekomendasi perlu badge/label:
  - Harga: VERIFIED/REVIEWED/UNVERIFIED, MADIUN_LOCAL/PROXY_JAWA_TIMUR, tanggal/sumber.
  - Gizi: lengkap/tidak lengkap/estimasi/unverified; “tidak tersedia” jangan tampil 0.
  - Resep: draft/development/karantina/direct serving; menu D tidak ditampilkan sebagai rekomendasi aktif.
  - Alergen: “tidak diketahui”, “NO_KNOWN_ALLERGEN bukan bebas”, cross-contact belum diketahui.
  - Lokal: produksi vs pasar vs musim; proxy label; 9 observasi tanpa FK.
- Schema frontend `schemas/quality.ts` perlu field baru; tidak boleh menghilangkan status saat mapping API.
- Perubahan UI/API dilakukan setelah DB/importer/service siap; stage perencanaan ini **tidak mengubah** frontend/API.
