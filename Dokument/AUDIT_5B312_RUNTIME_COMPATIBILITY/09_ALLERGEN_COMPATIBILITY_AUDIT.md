# 09 — Allergen Compatibility Audit

Tanggal: 2026-12-21T00:07:51

## Dataset final
- `07_alergen_bahan.csv`: 73 ID unik; status: NO_KNOWN_ALLERGEN=59, CONTAINS=13, UNKNOWN=1; kualitas: VERIFIED=42, REVIEWED=30, UNVERIFIED=1; cross-contact: UNKNOWN=73; not_guaranteed_free=ya 73/73.
- `07b_alergen_komponen.csv`: 79 baris komponen; BP0030 mempertahankan kedelai + gandum/gluten possible; BP0044 mempertahankan gandum/gluten + telur; BP0009/BP0010 tercatat eksplisit NO_KNOWN_ALLERGEN; BP0032 tetap UNKNOWN.
- `NO_KNOWN_ALLERGEN` bukan jaminan bebas alergen; semua cross-contact UNKNOWN; tidak ada NO_CROSS_CONTACT_RISK.

## Kompatibilitas schema/importer
- Schema `ingredient_allergens` (`ingredient_id`, `token` String(40), `status`, `cross_contamination_risk`, `source`, `data_status`, unique ingredient_id+token) secara teknis dapat menyimpan banyak token per bahan. Namun importer lama hanya membaca 07 berdasarkan `nama_bahan` dan memecah `alergen` dengan `;`; tidak membaca 07b, `komponen_alergen`, `possible_allergens`, `not_guaranteed_free`, `cross_contact_status`, atau status kualitas final.
- Importer lama menulis status `kandidat`/`data_status unverified`; menghapus token sumber lama yang tidak ada dalam daftar baru; berisiko menghilangkan komponen/status BP0030/BP0044/BP0032.

## Rekomendasi
Pertahankan data multi-alergen final; buat importer khusus yang memetakan 07+07b ke `ingredient_allergens` dan JSON `ingredients.allergens` dengan status/cross-contact yang benar. Jangan menyederhanakan alergen agar cocok dengan importer lama.
