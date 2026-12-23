# 06 — Nutrition Compatibility Audit

Tanggal: 2026-12-21T00:07:51

## Dataset final
- `03_komposisi_gizi.csv`: 73 baris, 73 `id_bahan` unik; 18 nutrien per bahan; basis 100 g (2 bahan volume 100 ml; garam stoikiometri); 412 sel kosong dipertahankan sebagai NULL/tidak tersedia.
- `03b_status_nutrisi_per_atribut.csv`: 1.314 baris; eligibilitas: DISPLAY_ESTIMATE_ONLY=8, ELIGIBLE_FOR_CALCULATION=53, NEEDS_HUMAN_REVIEW=657, NOT_AVAILABLE=412, QUARANTINED=184.
- Status: 3 VERIFIED, 26 ESTIMATED, 44 UNVERIFIED; 29 bahan karantina S33 (184 atribut QUARANTINED).

## Kompatibilitas ORM/importer
- `NutritionFact` hanya memiliki 10 kolom nutrien mesin (`calories, protein, carbs, fat, fiber, sugar_g, sodium_mg, calcium_mg, iron_mg, vitamin_c_mg`) + `details` JSON + `value_status` JSON. 18 kolom final harus dipetakan eksplisit; kolom lain masuk details.
- `bdd_percent` di ORM `NOT NULL` default 100, sedangkan final BP0012 memiliki `bdd_persen` kosong. Ini berisiko mengubah NULL/unknown menjadi 100 atau 0.
- Importer lama membaca `02_bahan_gizi` (`kalori_kcal`, `protein_g`, dst), bukan `03_komposisi_gizi`; `03b` tidak dibaca.
- Engine membaca `data_status`/`value_status` agregat, bukan `eligibility_atribut` final; tidak ada filter QUARANTINED/DISPLAY_ONLY/NEEDS_HUMAN_REVIEW.

## Kesimpulan
Secara data, gizi final konsisten dan NULL dipertahankan. Secara runtime, pemetaan 18 nutrien, status per atribut, dan BDD NULL memerlukan adapter/penyesuaian schema/importer. **Tidak boleh** menganggap impor lama berhasil atau mengubah NULL menjadi 0.
