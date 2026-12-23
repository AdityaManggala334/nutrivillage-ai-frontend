# 11 — Frontend Compatibility Audit

Tanggal: 2026-12-21T00:07:51

## Temuan
- Frontend `web-next/src/components/recipe-detail.tsx` dan `sppg-menu-detail.tsx` menampilkan badge bukti alergen dan `data_status` lokal/musim; tidak ditemukan label untuk `DISPLAY_ONLY`, `QUARANTINED`, `PROXY_JAWA_TIMUR`, `eligibility_harga`, `status_kualitas_resep_final`, `direct_serving_category`, atau `not_guaranteed_free`.
- Schema frontend `web-next/src/schemas/quality.ts` hanya memuat sebagian metadata kualitas (`record_data_status`, allergen quality); tidak memuat status final dataset 5B.3.11.
- Tidak ada perubahan UI/API dilakukan.

## Kebutuhan perubahan (daftar untuk tahap berikutnya)
1. API response harus membawa status kualitas/eligibility per data dan per atribut yang ditampilkan.
2. UI perlu label: harga terverifikasi vs estimasi/unverified/proxy; gizi lengkap/tidak lengkap/estimated; resep draft/karantina/direct serving; alergen UNKNOWN/cross-contact UNKNOWN; data lokal produksi vs pasar vs musim.
3. UI tidak boleh menampilkan NO_KNOWN_ALLERGEN sebagai bebas alergen atau harga UNVERIFIED sebagai harga aktual.
4. Tampilkan provenance/wilayah administratif dan peringatan kualitas.

## Status
**Belum kompatibel untuk menampilkan status final.** Perubahan API/UI diperlukan setelah integrasi data; stage ini tidak mengubah frontend.
