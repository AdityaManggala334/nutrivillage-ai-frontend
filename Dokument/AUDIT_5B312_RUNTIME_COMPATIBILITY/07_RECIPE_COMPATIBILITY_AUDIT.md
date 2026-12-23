# 07 — Recipe Compatibility Audit

Tanggal: 2026-12-21T00:07:51

## Dataset final
- 120 hidangan, 625 baris komponen; 625 pasangan unik `id_resep+id_bahan`; 625/625 kuantitas asli dipertahankan.
- 38 metode S35 direview S351 diterapkan; 9 kandidat perubahan S35 di `04b_resep_kandidat_perubahan.csv` **TIDAK diterapkan**.
- Status menu S351: B_siap_dengan_catatan=3, C_draft_rekonstruksi=8, D_karantina=109. Eligibility baris: DEVELOPMENT_CALCULATION=14, DISPLAY_ONLY=11, QUARANTINED=600.
- Direct serving: 17 menu (15 buah + M01/M02 plain milk); tidak dianggap resep biasa.
- Yield/berat matang/berat porsi tidak diisi; `yield_status` tetap UNKNOWN. 40 baris ml tidak dikonversi menjadi gram.

## Kompatibilitas runtime
- `Recipe` tidak memiliki field `status_kualitas_resep_final`, `eligibility_resep`, `direct_serving_category`, `status_karantina_final`, atau `basis_porsi_status`; `RecipeIngredient` memiliki `weight_gross_g/weight_net_g/data_status` tetapi importer lama tidak mengisi dari final.
- Importer lama membaca `01_menu_komponen`/`03_resep_komponen` dengan `menu_id`,`bahan_id`,`nama_bahan`,`jumlah`; final memakai `id_hidangan`,`id_resep`,`id_bahan`,`jumlah_bahan`.
- Kandidat `04b` tidak boleh diimpor otomatis; `04c` juga tidak dikenali importer.

## Rekomendasi
Mapping menu/resep ID dan status/eligibility/direct serving diperlukan di Stage 5B.3.13; jangan mengubah algoritma rekomendasi/resep sekarang.
