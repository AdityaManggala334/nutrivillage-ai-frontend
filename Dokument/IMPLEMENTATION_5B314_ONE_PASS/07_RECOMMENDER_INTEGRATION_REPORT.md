# 07 — Recommender Integration Report

- `engine_data.bangun_snapshot` sekarang memilih `Ingredient`/`Recipe` final aktif (`dataset_version='FINAL_5B311', is_active=1`) bila ada; fallback ke legacy jika tidak ada dataset final.
- Resep QUARANTINED disaring di engine; `recommender._kandidat_ranking` hanya mengizinkan DEVELOPMENT_CALCULATION untuk ranking bila status final tersedia.
- Uji snapshot dengan DB aktif: 73 bahan final, 11 menu non-quarantined; 3 menu DEVELOPMENT eligible ranking; peringatan rekomendasi muncul untuk keterbatasan menu/harga.
- Formula SAW/ANDIL/GGL/biaya/bobot/sesi diverifikasi tidak berubah: BOBOT_GOAL (hemat 30/40/15/15; tinggi-protein 50/20/15/15; rendah-lemak 45/25/15/15; pangan-lokal 30/20/35/15), BOBOT_SAW_BAKU 40/30/15/15, BOBOT_ENERGI/ANGGARAN_SESI 0.20/0.10/0.35/0.10/0.25.
- Caveat: cakupan menu final yang eligible kecil (3 development), sehingga kualitas rekomendasi terbatas; ini keterbatasan data final, bukan perubahan formula.