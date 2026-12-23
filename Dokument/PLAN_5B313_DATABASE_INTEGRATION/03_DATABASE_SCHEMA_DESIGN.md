# 03 — Database Schema Design (Rancangan, Belum Diterapkan)

Tanggal: 2026-12-21T00:16:42

Prinsip: **additive, non-destruktif, nullable untuk data yang belum tersedia, histori legacy dipertahankan**. Semua perubahan di bawah adalah rancangan; tidak ada DDL yang dijalankan pada stage ini.

## A. Perluasan tabel existing
### 1) `ingredients`
Tambah: `dataset_version VARCHAR(16) NOT NULL DEFAULT 'LEGACY'`, `is_active BOOLEAN NOT NULL DEFAULT 0`, `nama_bahan_asli VARCHAR(120)`, `kelompok_bahan VARCHAR(32)`, `subkelompok VARCHAR(64)`, `nama_latin_kandidat VARCHAR(120)`, `status_nama_latin_kandidat VARCHAR(24)`, `kondisi_bahan_kandidat VARCHAR(24)`, `status_kondisi_kandidat VARCHAR(24)`, `status_satuan VARCHAR(32)`, `canonical_decision VARCHAR(64)`, `status_gizi VARCHAR(16)`, `status_alergen VARCHAR(24)`, `status_harga VARCHAR(16)`, `status_lokal VARCHAR(32)`, `eligibility_master VARCHAR(32)`.
Existing dipakai: `code` (BP0001–BP0073 untuk final), `name`, `category` (mapping enum eksplisit), `unit` (g/ml/kg), `condition` (kondisi asli), `identity_status`, `data_status`, `source_data`. Index: `UNIQUE(code)`, `INDEX(dataset_version, is_active)`, `INDEX(identity_status)`. Gunakan VARCHAR + validasi aplikasi untuk status baru agar tidak memutus enum legacy.

### 2) `nutrition_facts` + `nutrition_attribute_status` (baru)
- `bdd_percent` diubah menjadi **NULLABLE** (BP0012 harus NULL/unknown, bukan 100/0); tambah `bdd_status VARCHAR(24)`, `status_kualitas_komposisi VARCHAR(16)`, `eligibility_komposisi VARCHAR(32)`, `karantina_5b33 BOOLEAN NOT NULL DEFAULT 0`, `dataset_version VARCHAR(16)`.
- 10 nutrien mesin existing (`calories, protein, carbs, fat, fiber, sugar_g, sodium_mg, calcium_mg, iron_mg, vitamin_c_mg`) diisi dari final; 18 nutrien final yang tidak punya kolom mesin disimpan di `details` JSON **dan** seluruh 18 atribut ditulis ke tabel baru `nutrition_attribute_status`.
- `nutrition_attribute_status`: `id PK`, `ingredient_id FK NOT NULL`, `nutrien VARCHAR(32) NOT NULL`, `nilai Numeric NULL`, `sel_kosong BOOLEAN NOT NULL`, `status_kualitas VARCHAR(16) NOT NULL`, `status_padanan VARCHAR(24)`, `status_sumber VARCHAR(64)`, `basis_nilai_gizi VARCHAR(60)`, `karantina_5b33 BOOLEAN`, `eligibility_atribut VARCHAR(32) NOT NULL`, `alasan TEXT`, `UNIQUE(ingredient_id, nutrien)`, index eligibility. `value_status` JSON existing tetap untuk kompatibilitas engine.

### 3) `recipes` + `recipe_ingredients`
- `recipes`: tambah `dataset_version`, `is_active`, `status_kualitas_resep_final VARCHAR(16)`, `eligibility_resep VARCHAR(32)`, `basis_porsi_status VARCHAR(64)`, `yield_status VARCHAR(64)`, `direct_serving_category VARCHAR(48)`, `source_recipe_final VARCHAR(255)`, `catatan_final TEXT`. Existing `net_weight_g`, `cooked_weight_g`, `portion_weight_g`, `cooking_method`, `servings`, `data_status` tetap; nilai belum diketahui = NULL.
- `recipe_ingredients`: existing `quantity`, `unit`, `weight_gross_g`, `weight_net_g`, `original_unit`, `cooking_method`, `data_status`; tambah `sumber_metode VARCHAR(255)`, `status_nutrisi_bahan VARCHAR(16)` opsional, `dataset_version VARCHAR(16)`. Unique `(recipe_id, ingredient_id)` existing dipertahankan.

### 4) `prices`
Tambah `source_url VARCHAR(255)`, `wilayah_administratif VARCHAR(120)`, `wilayah_operasional VARCHAR(24)`, `basis_harga VARCHAR(16)`, `eligibility_harga VARCHAR(32)`, `dataset_version VARCHAR(16)`. Existing `price`, `unit`, `recorded_date`, `source`, `status`, `data_status`, `price_basis`, `package_size`, `package_unit`; **`basis_harga` final (kg/liter) bukan `price_basis` lama (gross/net_edible/processed)**; `price_basis` diisi hanya bila bukti basis harga tersedia, selain itu NULL. Index `(wilayah_operasional, eligibility_harga)`.

### 5) `local_production_records` + `seasonal_evidence` (baru)
- `local_production_records` sudah mendukung observasi tahunan, `ingredient_id` nullable, `commodity_name`, `mapping_status`, `region_name`, `period_year/month`, `data_kind`, `value`, `unit`, `source_institution/url`, `data_status`, `dedupe_key`. Tambah `wilayah_operasional VARCHAR(24)`, `source_observation_id VARCHAR(32)` (LOC001–LOC010), `id_bahan_kandidat VARCHAR(160)`, `status_kualitas VARCHAR(16)`, `catatan_final TEXT`.
- `seasonal_evidence` (baru untuk 06b): `id PK`, `ingredient_id FK NULL`, `nama_bahan VARCHAR(120)`, `wilayah_operasional VARCHAR(24)`, `status_bukti_musiman VARCHAR(40)`, `tingkat_kepastian VARCHAR(40)`, `komoditas_sumber`, `periode`, `jenis_bukti`, `sumber_id`, `source_url`, `bukti TEXT`, `keterbatasan TEXT`, `eligibility_musiman VARCHAR(24)`, `unique(ingredient_id, sumber_id, periode)`. **Tidak** memaksa `seasonal_availability` bulanan lama.

### 6) `allergen_final_evidence` (baru) + sinkronisasi existing
`allergen_final_evidence`: `id`, `ingredient_id FK NOT NULL`, `component_name VARCHAR(80)`, `component_status VARCHAR(32)` (CONTAINS/UNKNOWN_PRODUCT_DEPENDENT/UNKNOWN/NO_KNOWN_ALLERGEN), `quality_status VARCHAR(16)`, `status_verifikasi VARCHAR(32)`, `cross_contact_status VARCHAR(16)`, `not_guaranteed_free VARCHAR(4)`, `source VARCHAR(255)`, `catatan TEXT`, `possible_allergens TEXT`, `UNIQUE(ingredient_id, component_name, component_status)`.
73 ID final masing-masing minimal 1 baris (NO_KNOWN/UNKNOWN eksplisit); 07b 79 komponen menjadi bukti multi-komponen. `ingredient_allergens` existing dapat diisi token untuk kompatibilitas engine hanya dari komponen CONTAINS yang disetujui; `ingredients.allergens` JSON filter lama tidak boleh dianggap bukti bebas.

### 7) Tabel audit import
`dataset_import_batches`: `id`, `batch_uuid UNIQUE`, `dataset_version`, `mode`, `started_at`, `finished_at`, `status`, `checksum_manifest`, `row_counts JSON`, `error_count`, `executed_by`; opsional `dataset_import_errors`. `LocalProductionHistory` existing dipertahankan untuk audit perubahan.

## B. Constraint dan normalisasi
- FK final memakai numeric PK baru; `ingredient_id_map`/`recipe_id_map` adalah satu-satunya jembatan legacy↔final.
- Nullable wajib: `bdd_percent`, semua nilai nutrien, `local_production_records.ingredient_id`, `seasonal_evidence.ingredient_id`, berat/yield. NOT NULL: ID, status, eligibility, satuan, nama, kode unik.
- Tidak ada default 0 untuk nilai nutrisi/harga; default hanya untuk flag/versi aman.

## C. Yang tidak diubah
Tabel legacy tidak diubah destruktif, tidak ada rename/drop ID; formula/recommender tidak disentuh. Semua DDL adalah usulan untuk migration Stage 5B.3.14.
