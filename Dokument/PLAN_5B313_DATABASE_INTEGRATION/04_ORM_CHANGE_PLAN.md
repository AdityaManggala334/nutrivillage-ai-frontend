# 04 — ORM Change Plan (Belum Diterapkan)

Tanggal: 2026-12-21T00:16:42

## Model yang perlu diubah
| File | Model | Perubahan minimum |
|---|---|---|
| `app/models/catalog.py` | `Ingredient` | Tambah kolom status/versi/metadata kandidat/aktif; field existing dipertahankan; jangan ubah enum legacy. |
| `app/models/catalog.py` | `NutritionFact` | `bdd_percent` nullable; tambah `bdd_status`, `status_kualitas_komposisi`, `eligibility_komposisi`, `karantina_5b33`, `dataset_version`; relasi ke `NutritionAttributeStatus`. |
| `app/models/catalog.py` | `IngredientAllergen` | Dipertahankan untuk kompatibilitas token engine; tambahkan relasi/evidence table baru; jangan pakai status enum lama sebagai pengganti status final. |
| `app/models/catalog.py` | `LocalProductionRecord` | Tambah field `wilayah_operasional`, `source_observation_id`, `id_bahan_kandidat`, `status_kualitas`, `catatan_final`. |
| `app/models/catalog.py` | model baru `NutritionAttributeStatus`, `AllergenFinalEvidence`, `SeasonalEvidence`, `IngredientIdMap`, `DatasetImportBatch` | Definisikan PK/FK/unique/index; tabel baru additive. |
| `app/models/recipe.py` | `Recipe`, `RecipeIngredient` | `Recipe` tambah status/eligibility/direct serving/basis/yield/versi/aktif; `RecipeIngredient` tambah sumber_metode/versi. Berat/yield tetap nullable. |
| `app/models/price.py` | `Price` | Tambah source_url/wilayah administratif/operasional/basis_harga/eligibility_harga/versi; jangan overload `price_basis` enum. |
| `app/models/recipe.py` atau baru | `RecipeIdMap` | Mapping final↔legacy recipe; legacy_recipe_code nullable; unique. |

## Migration plan (tidak dijalankan)
- Buat `scripts/migrate_p5_final_dataset_schema.py` mengikuti pola backup + rebuild SQLite pada `migrate_p1/p2/p3/p4`; tidak menghapus kolom/tabel lama.
- Tahap DDL: tambah kolom nullable/berdefault aman, buat tabel/unique/index baru, ubah `nutrition_facts.bdd_percent` nullable via rebuild SQLite (backup + transaction + validasi model).
- Jangan menambah enum DB yang tidak kompatibel dengan legacy; gunakan VARCHAR + validasi aplikasi atau enum baru hanya untuk kolom baru.
- Uji migration pada salinan DB, bukan DB aktif; rollback = restore backup penuh/checksum.

## Yang tidak diubah
- Tidak mengubah `app/services/nutrition_core.py`, `app/services/recommender.py`, formula SAW/ANDIL/GGL/biaya, bobot, atau alokasi sesi. Perubahan model hanya untuk menyimpan/membaca dataset final; gate penerapan di service terpisah.
