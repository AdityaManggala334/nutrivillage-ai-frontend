# 10 — API & Recommender Compatibility Audit

Tanggal: 2026-12-21T00:07:51

## Temuan kode
- `app/services/engine_data.py` membaca ORM `Ingredient`, `NutritionFact`, `RecipeIngredient`, `LocalAvailability`, `SeasonalAvailability`, `IngredientAllergen`, `ingredients.allergens`; menggunakan `data_status`/`value_status` dan agregasi status, bukan `eligibility_atribut`/`eligibility_harga`/`eligibility_resep`/`direct_serving_category`/`wilayah_operasional` final.
- `app/services/recommender.py` memakai data engine dan skor; tidak memiliki gate `QUARANTINED`, `DISPLAY_ONLY`, `NEEDS_HUMAN_REVIEW`, atau `NOT_AVAILABLE` final.
- Tidak ditemukan pembacaan `PRODUCTION_CALCULATION`/`DEVELOPMENT_CALCULATION`/`DISPLAY_ONLY`/`QUARANTINED`/`PROXY_JAWA_TIMUR` di folder services/routers.
- Formula SAW/ANDIL/GGL/biaya, bobot SAW, alokasi sesi tidak berubah dan **tidak diaudit untuk diubah**; tidak ada file yang diubah pada stage ini.

## Dampak
Jika data final masuk tanpa gate, bahan/resep karantina, harga UNVERIFIED, gizi unverified/estimated, alergen UNKNOWN, atau direct serving dapat masuk rekomendasi aktif dan tampak seolah final.

## Rekomendasi
Pada tahap integrasi nanti tambahkan gate eligibility di service/recommender tanpa mengubah formula; baca status final/DB baru; tolak data non-eligible dari kalkulasi produksi; jangan ubah kode sekarang.
