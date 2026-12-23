# 15 — Analisis Dampak Integrasi

Status: **VERIFIED (analisis)** | Matriks: `artifacts/integration_impact_matrix.csv`

## Matriks dampak ringkas
| Komponen | Dampak desain | Perubahan sekarang? | Risiko |
|---|---|---|---|
| Dataset FINAL/FINAL_UJI | Tidak diubah; tidak memuat harga siap santap | TIDAK | Rendah |
| Database aktif | Tidak ada migration/DML; tabel market_* baru hanya pada implementasi setelah DEC-04 | TIDAK | Rendah |
| Backend FastAPI | Router/service/skema baru terpisah (`market_prices`) | TIDAK (desain) | Sedang |
| Frontend Next.js | Komponen/section atau halaman baru terpisah | TIDAK (desain) | Rendah |
| API existing | Tidak berubah; endpoint market aditif | TIDAK | Rendah |
| Mesin SAW | Tidak memakai harga siap santap | TIDAK | Tinggi bila dilanggar |
| Perhitungan biaya resep | Tetap dari komposisi resep × harga bahan | TIDAK | Tinggi bila dicampur |
| Meal planner | Tidak memakai harga siap santap | TIDAK | Rendah |
| Shopping list | Tetap daftar bahan | TIDAK | Rendah |
| Data Quality UI | Panel kualitas bahan tidak diubah; status market terpisah | TIDAK | Rendah |
| Role masyarakat umum | Baca info harga siap santap berlabel | TIDAK | Rendah |
| Role Petugas SPPG | Default baca-saja; tulis butuh persetujuan | TIDAK | Sedang |

## Jaminan non-interferensi
- Status `DISPLAY_ONLY` adalah label produk; secara teknis tidak ada aliran data dari `market_*` ke service rekomendasi, `recipe.estimated_cost`, `engine_data.py`, `nutrition_core.py`, `recommender.py`, atau `system_config`.
- Tidak ada perubahan bobot SAW, normalisasi, gizi, GGL, alokasi sesi, safety gate, kelayakan, ranking, atau pemilihan menu.
- Harga siap santap tidak menjadi pengganti harga bahan pada `prices` atau perhitungan biaya resep.
- Meal planner/shopping list tetap memakai mekanisme yang ada; tidak ada item harga siap santap yang masuk daftar belanja.
- Data Quality UI bahan tetap seperti 5B.3.21; label status market berdiri sendiri agar tidak tertukar dengan status kualitas bahan.

## Kebutuhan saat implementasi (nanti, belum dilakukan)
- Migration aditif tabel `market_*` + index; tanpa mengubah tabel lama; persetujuan DEC-04.
- Service & router baru; tidak mengubah endpoint resep/rekomendasi kecuali opsi tautan opsional yang terpisah.
- Komponen frontend baru; file yang dilindungi `meal-plan-results.tsx` tidak disentuh.
- RBAC baru untuk penulis/verifikator; test terisolasi dengan guard DB; audit trail.
- Bila kelak ingin memakai harga siap santap untuk fitur lain (mis. perbandingan hemat), itu keputusan produk terpisah dan tetap tidak boleh mengubah SAW tanpa stage khusus.

## Risiko integrasi utama
- Pencampuran konsep oleh pengembang/pengguna jika label tidak jelas → mitigasi: penamaan `market_*` terpisah, label UI eksplisit, larangan field di schema rekomendasi.
- Query tidak sengaja menggabungkan lokal/proxy atau paket/komponen → mitigasi: aturan pembandingan di service + test.
- Menampilkan data belum terverifikasi → mitigasi: filter status di endpoint publik.
