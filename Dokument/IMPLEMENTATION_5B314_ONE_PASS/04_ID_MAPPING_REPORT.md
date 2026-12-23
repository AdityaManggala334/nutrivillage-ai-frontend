# 04 — ID Mapping Report

- `ingredient_id_map`: **73 baris**; setiap `id_bahan` BP0001–BP0073 dipetakan dari `id_bahan_lama` ke `ingredients.code` legacy (B001–B094), 73/73 cocok. Tidak ada mapping berdasarkan nama.
- BP0045 (B069) dan BP0070 (B094) tetap dua baris dan dua ID final; tidak merge.
- `recipe_id_map`: **120 baris** untuk 120 menu final dengan `final_recipe_id` baru dan `recipes.code='FNL-<id_hidangan>'`; `legacy_recipe_code`/`legacy_recipe_id` NULL karena legacy 57 resep M001–M057 tidak memiliki mapping 1:1 (hanya 2 nama exact, tidak dipakai).
- Histori `recommendation_items`, `history_entries`, `meal_plans`, `shopping_list_items` tetap menunjuk ID legacy lama; tidak diubah.
- `final_ingredient_attributes` 73 baris menyimpan metadata kandidat/status final; bukan pengganti identitas legacy.