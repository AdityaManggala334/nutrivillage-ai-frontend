# Stage 5B.3.14 — One-Pass Dataset Integration & System Stabilization

Tanggal: 2026-12-21T00:37:25  
Status akhir: **PASS_WITH_CAVEATS**  
Mode: implementasi aktual dilakukan; formula bisnis tidak diubah.

## Yang berhasil diimplementasikan
- Backup konsisten DB + checksum + restore test ke salinan terpisah.
- Migration additive `scripts/migrate_p5_final_dataset_schema.py`: 25 kolom baru, 7 tabel baru, `nutrition_facts.bdd_percent` nullable; legacy dipertahankan.
- ORM/model baru dan perluasan model existing.
- Importer final baru `app/services/final_dataset_import.py` + CLI `scripts/import_final_dataset.py`: preflight, dry-run, idempotent, batch audit, validasi.
- Import final: **73 bahan final**, **73 nutrition facts**, **1.314 attribute status**, **120 resep**, **625 komponen**, **73 harga**, **10 produksi lokal**, **74 seasonal evidence**, **79 allergen evidence**, **73 ingredient map**, **120 recipe map**.
- 73/73 mapping `id_bahan_lama` ke DB legacy code; BP0045/BP0070 tetap terpisah.
- Legacy tetap utuh: 73 ingredients, 57 recipes, 269 recipe_ingredients, 72 prices, 49 local availability, 516 seasonal availability, 7 users, 29 history, 94 meal_plans, 29 recommendations.
- Engine memilih bahan/resep final aktif, mengecualikan resep QUARANTINED, dan gate ranking hanya DEVELOPMENT_CALCULATION. Formula SAW/ANDIL/GGL/biaya/bobot/sesi tidak diubah.
- API smoke: `/health` 200; `/api/v1/recipes` 200 setelah perbaikan `cooking_time_min`/panjang `cooking_method`.

## Yang belum sempurna / caveat
- Frontend tidak diubah untuk menampilkan seluruh label status final; API response schema juga belum diperluas penuh. Ini P1 tersisa.
- Hanya 11 menu final non-quarantined yang masuk snapshot engine; gate ranking DEVELOPMENT hanya 3 menu (rekomendasi terbatas, peringatan muncul).
- Test suite pytest/httpx tidak tersedia di environment; baseline/regression suite tidak dapat dijalankan. Diganti integration assertions dan API smoke; full regression tetap OPEN.
- Live uvicorn lama masih berjalan dengan kode proses lama; restart terkendali diperlukan untuk mengaktifkan kode baru di layanan aktif (tidak dilakukan agar tidak menghentikan layanan sepihak).
- File `04c_katalog_hidangan_final.csv` yang disebut README 5B.3.11 tidak ada; tidak diubah pada integrasi.
- 9 observasi lokal tetap tanpa FK; 51 harga UNVERIFIED tersimpan DISPLAY_ONLY; 73/73 allergen cross-contact UNKNOWN; data quarantined tetap diblokir.

## Keputusan
Sistem **dapat dilanjutkan untuk pengembangan dengan dataset final terintegrasi**, dengan caveat di atas; belum memenuhi seluruh kriteria `PASS` penuh (frontend/status API/regression suite).