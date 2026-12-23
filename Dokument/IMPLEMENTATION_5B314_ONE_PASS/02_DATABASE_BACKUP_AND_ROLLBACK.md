# Bukti Backup, Restore, dan Rollback

- DB sumber sebelum integrasi: `/home/amputra/.nutrivillage/nv_demo.db` — 712704 byte, SHA256 `6cf218ce8e05487b0647fde056abf6d0d9e748fc1a74f0eaf7083cbe49da7063`.
- Backup konsisten (SQLite backup API): `backups/nv_demo_pre_5b314.db` — 712704 byte, SHA256 `c68d3e1b658265cc3e6bbdccdf35b8934fc7403b8cfdaee5419e6e8734684bdf`.
- Restore test ke salinan `/tmp/opencode/nv_demo_restore_test_5b314.db`: ukuran 712704 byte, SHA256 `c68d3e1b658265cc3e6bbdccdf35b8934fc7403b8cfdaee5419e6e8734684bdf`; 39 tabel; key counts sama dengan backup (ingredients 73, recipes 57, recipe_ingredients 269, users 7, history_entries 29, meal_plans 94, recommendations 29).
- DB aktif setelah integrasi: SHA256 `9dab74726d8bc964799d22e02b13d19998bdbf1dc838d9bdd2a80f3957ed2cc4`, ukuran 1540096 byte. Migration gagal pertama pada rebuild nutrition_facts ditangani dengan mengembalikan rename tabel dan menjalankan ulang migration yang sudah diperbaiki; backup tetap tersedia.
- Rollback tersedia dengan restore file backup di atas (belum dilakukan karena integrasi berhasil); jangan restore tanpa persetujuan.
