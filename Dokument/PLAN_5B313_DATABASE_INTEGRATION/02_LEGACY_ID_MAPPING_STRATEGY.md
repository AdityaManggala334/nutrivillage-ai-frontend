# 02 — Legacy ID Mapping Strategy

Tanggal: 2026-12-21T00:16:42

## Bukti mapping bahan (bukan asumsi)
- `02_master_bahan_pangan.csv` memiliki `id_bahan_lama` unik 73/73; seluruh 73 nilai cocok 1:1 dengan `ingredients.code` di DB legacy (`B001`, `B002`, ... `B094`); tidak ada code master tanpa pasangan DB atau sebaliknya.
- Nama tampilan berbeda pada 30/73 (DB memakai nama lebih panjang seperti `Beras giling, mentah`), sehingga **nama tidak boleh dipakai sebagai kunci mapping**; kunci mapping adalah `id_bahan_lama`/legacy code.
- BP0045 (legacy `B069`, DB `Nanas`) dan BP0070 (legacy `B094`, DB `Nanas, segar`) tetap dua ID dan dua baris; jangan merge.

## Rekomendasi tabel mapping
- **`ingredient_id_map`**: `legacy_code` UNIQUE, `legacy_ingredient_id` FK/nullable, `canonical_id` (BP0001–BP0073) UNIQUE, `final_ingredient_id` FK/nullable, `mapping_method` (`id_bahan_lama_exact_73_73`), `evidence_source`, `verified_at`, `mapping_status`.
- Pada implementasi, baris **legacy tetap utuh** (`ingredients.id` lama tidak diubah); baris final baru dibuat dengan `ingredients.code = BPxxxx`, `dataset_version='FINAL_5B311'`, `is_active=1`; baris legacy diberi `dataset_version='LEGACY'`, `is_active=0` untuk katalog aktif tetapi tetap dapat dibaca histori.
- `ingredient_id_map` menyimpan kedua numeric ID, sehingga laporan/history dapat ditelusuri tanpa menimpa FK lama.

## Resep legacy
- DB memiliki 57 resep kode `M001`–`M057`; dataset final memiliki 120 `id_hidangan`/`id_resep` (K/H/S/N/B/M). Hanya 2/57 nama exact match; **tidak cukup** untuk mapping; jangan menganggap 1:1.
- Buat resep final **baru** dengan `recipes.code='FNL-<id_hidangan>'` (mis. `FNL-K03`) dan numeric PK baru; legacy `M001`–`M057` dipertahankan.
- **`recipe_id_map`**: `final_recipe_id`, `id_hidangan`, `id_resep`, `legacy_recipe_code` nullable, `legacy_recipe_id` nullable, `mapping_status` (`new_final_dataset`/`human_verified`/`no_legacy_match`), `evidence`. Tidak ada remap otomatis.

## Histori dan transaksi
- `recommendation_items`, `history_entries`, `meal_plans` tetap menunjuk `recipes.id` legacy; `shopping_list_items` tetap menunjuk `ingredient_id` legacy; tidak boleh dihapus/ditimpa.
- Rekomendasi/meal plan baru setelah integrasi memakai baris final; histori lama tetap valid sebagai arsip. Jika histori perlu ditampilkan dengan ID final, gunakan mapping dan tampilkan catatan versi, bukan remap destruktif.
- Bahan tanpa padanan pasti: tidak ada di 73 master final; untuk komoditas lokal tanpa FK (9 observasi) tetap NULL; untuk data baru di luar 73, tolak impor atau buat mapping human-verified.

## Pencegahan duplikasi
- Unique constraint: `ingredients.code`, `ingredient_id_map.legacy_code`, `ingredient_id_map.canonical_id`, `recipe_id_map.id_hidangan`, `recipe_id_map.final_recipe_id`.
- Importer idempoten per `dataset_version`/canonical ID; dry-run menampilkan existing vs new; jangan menjalankan import ganda tanpa batch id dan checksum.
