# 09 — Price Quality UI

- Backend `PriceOut` sudah memiliki field additive wilayah_administratif, wilayah_operasional, basis_harga, eligibility_harga, data_status, source_url, dataset_version (Stage 5B.3.16).
- Frontend belum menampilkan badge harga MADIUN_LOCAL vs PROXY_JAWA_TIMUR, status VERIFIED/REVIEWED/UNVERIFIED, eligibility, sumber/tanggal secara lengkap; `PriceFreshnessBadge`/disclaimer lama tetap ada.
- Status: **belum selesai** (P1). Perlu komponen harga transparan; jangan menampilkan harga proxy/UNVERIFIED sebagai harga aktual.