# 15 — Formula and Legacy Integrity

- Formula tidak diubah: bobot SAW, alokasi sesi 0.20/0.10/0.35/0.10/0.25, ANDIL, GGL, biaya, nutrisi, BATAS_LEMAK_PCT 0.30, direct serving, deduplikasi, safety gate; backend 606 test lulus.
- Legacy utuh: 73 legacy ingredients, 57 legacy recipes; existing users 1–7 tidak dihapus/diubah; history/recommendations lama tetap (ditambah 1 data uji baru); shopping items tetap 73; meal plans 94.
- Final: 73 final ingredients, 120 final recipes, 625 final recipe_ingredients; dataset final/UJI hash tidak berubah.
- DB berubah hanya karena data uji sementara; backup + restore test tersedia; tidak ada reset/seed/migration.
- Tidak ada commit Git; tidak ada deploy production.