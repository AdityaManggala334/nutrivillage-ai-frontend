# 03 — Schema and Migration Report

- Migration diterapkan: `scripts/migrate_p5_final_dataset_schema.py --apply` (SQLite).
- Kolom additive: 25 kolom pada ingredients, recipes, recipe_ingredients, prices, local_production_records.
- `nutrition_facts.bdd_percent` menjadi nullable; BP0012 bernilai NULL (bukan 100/0).
- Tabel baru: ingredient_id_map, recipe_id_map, final_ingredient_attributes, nutrition_attribute_status, allergen_final_evidence, seasonal_evidence, dataset_import_batches.
- Legacy tidak dihapus; tidak ada rename/drop ID; tidak ada perubahan formula.
- Catatan insiden migration: percobaan pertama gagal saat rebuild karena dialect; tabel `nutrition_facts_old` dikembalikan ke `nutrition_facts`, script diperbaiki, lalu migration dijalankan ulang sukses. Backup tersedia.
- Jumlah tabel akhir: 46 (39 legacy + 7 tabel baru). Data legacy 73/57/269/72/49/516/7/29/94/29 utuh.
- Batasan: migration hanya diuji pada SQLite dev; belum diuji pada TiDB/MySQL produksi.