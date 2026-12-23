# 04 — Recommender Safety Report

- Engine memilih bahan/resep final aktif; fallback legacy hanya jika dataset final tidak ada.
- `QUARANTINED` disaring di engine; `recommender._kandidat_ranking` hanya DEVELOPMENT_CALCULATION untuk ranking final; DISPLAY_ONLY tidak memengaruhi ranking.
- Snapshot final: 73 bahan, 11 menu non-quarantined, 3 menu DEVELOPMENT eligible ranking; rekomendasi berjalan dengan peringatan keterbatasan menu/harga; tidak ada fallback diam-diam ke 109 menu karantina.
- Status eligibility/status kualitas terbawa ke response resep; formula SAW/ANDIL/GGL/biaya tidak diubah.
- Caveat: hanya 3 menu eligible ranking; tidak mengubah status karantina demi menambah menu.