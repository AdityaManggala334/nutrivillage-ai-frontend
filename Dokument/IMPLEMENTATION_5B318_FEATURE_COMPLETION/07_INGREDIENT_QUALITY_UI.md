# 07 — Ingredient Quality UI

- Backend schema `IngredientOut` sudah memiliki field additive status_gizi/status_alergen/status_harga/status_lokal/canonical_decision/eligibility_master (Stage 5B.3.16), tetapi router admin belum di-join ke `final_ingredient_attributes`; field dapat tampil null.
- Frontend belum memiliki tampilan khusus status kualitas bahan (identitas, kondisi, ketersediaan data); baru status resep dan metadata yang sudah ada.
- Status: **belum selesai**; tidak ada perubahan UI pada Stage 5B.3.18. Perlu komponen ringkasan kualitas bahan dan pengujian endpoint admin terautentikasi.