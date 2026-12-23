# 04 — UI Kualitas Harga

Status: **VERIFIED**

## Yang dibangun
- Bagian "Kualitas harga bahan" menampilkan harga terbaru yang berstatus disetujui beserta wilayah operasional, basis harga, eligibility harga, data_status, sumber, dan tanggal.
- Legenda label harga ("Label harga:") menjelaskan VERIFIED/REVIEWED/ESTIMATED/UNVERIFIED/PROXY dan peringatan bahwa harga proksi tidak sama dengan harga pasar setempat.
- Hanya harga approved yang diambil; bahan tanpa harga menampilkan "Belum tersedia".
- Tidak ada klaim harga jual warung; stage ini tidak menambah data harga.

## Data aktual (read-only)
- Harga approved: 72 baris dengan wilayah NULL + 13 MADIUN_LOCAL reviewed + 9 MADIUN_LOCAL verified.
- 0 baris PROXY_JAWA_TIMUR berstatus approved; label proksi hanya tampil sebagai legenda/warning (tidak muncul sebagai data).
- Wilayah MADIUN diperlakukan sebagai Kab. Madiun + Kota Madiun.

## Verifikasi
- API recipe 60: bahan "Beras jagung putih" tanpa harga → `price_status=null`; bahan "Beras giling" & "Air" → `reviewed`.
- Tes unit: `tests/test_p5b321_quality_api.py` memastikan hanya harga approved yang disertakan.
- Browser: heading harga, legenda, dan peringatan proksi ada di 1440/768/390; tidak ada overflow.
