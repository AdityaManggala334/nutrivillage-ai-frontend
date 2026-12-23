# 06 — Data Eligibility Report

- Status gizi final di `nutrition_attribute_status`: ELIGIBLE_FOR_CALCULATION 53, DISPLAY_ESTIMATE_ONLY 8, QUARANTINED 184, NEEDS_HUMAN_REVIEW 657, NOT_AVAILABLE 412. Sel kosong 412 tetap NULL; BP0012 BDD NULL.
- Harga: 9 PRODUCTION_CALCULATION, 13 DEVELOPMENT_CALCULATION, 51 DISPLAY_ONLY; wilayah MADIUN_LOCAL 23, PROXY_JAWA_TIMUR 50; status VERIFIED 9/REVIEWED 13/UNVERIFIED 51.
- Resep: DEVELOPMENT_CALCULATION 3, DISPLAY_ONLY 8, QUARANTINED 109. Hanya 3 menu development yang boleh memengaruhi ranking; 11 menu non-quarantined ada di snapshot engine. Direct serving 17 menu ditandai.
- Alergen: 13 CONTAINS, 1 UNKNOWN (BP0032), 59 NO_KNOWN_ALLERGEN; 79 evidence rows; cross-contact 73/73 UNKNOWN; not_guaranteed_free=ya 73/73; BP0030 3 evidence rows, BP0044 2; BP0009/BP0010 punya evidence eksplisit; 0 final ingredient tanpa evidence.
- Lokal: 10 record produksi (LOC010 mapped BP0069; 9 tanpa FK), 74 seasonal evidence; produksi/pasar/musim tidak dicampur.
- Safety gate: engine memilih bahan/resep final aktif, mengecualikan QUARANTINED; recommender `_kandidat_ranking` hanya DEVELOPMENT_CALCULATION; data legacy tanpa label final memakai fallback lama. Frontend/API response belum menampilkan seluruh status (remaining).