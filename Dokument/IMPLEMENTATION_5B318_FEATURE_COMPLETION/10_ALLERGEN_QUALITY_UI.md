# 10 — Allergen Quality UI

- Backend memiliki data allergen_final_evidence 79 baris, status CONTAINS/NO_KNOWN_ALLERGEN/UNKNOWN, cross-contact UNKNOWN 73/73, not_guaranteed_free=ya; API recipe membawa `allergen_quality`.
- Frontend saat ini menampilkan “Bukti alergen tersedia/belum tersedia” dan tidak mengklaim bebas alergen; belum ada tampilan rinci CONTAINS/NO_KNOWN_ALLERGEN/UNKNOWN/cross-contact/not_guaranteed_free per bahan.
- Status: **parsial/belum selesai**; perlu panel alergen konservatif tanpa klaim bebas.