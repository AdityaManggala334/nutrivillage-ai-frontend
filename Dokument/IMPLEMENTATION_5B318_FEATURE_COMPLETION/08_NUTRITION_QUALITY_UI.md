# 08 — Nutrition Quality UI

- Backend `NutritionFactOut` sudah mendukung BDD nullable, bdd_status, status_kualitas_komposisi, eligibility_komposisi, karantina_5b33, dataset_version; data 03b per atribut tersedia di DB (1314 baris).
- Frontend menampilkan metadata kualitas gizi yang sudah ada (`NutritionFacts` + quality map), tetapi belum ada tampilan lengkap VERIFIED/ESTIMATED/UNVERIFIED/UNKNOWN/QUARANTINED/NOT_AVAILABLE per atribut; NULL tidak ditampilkan sebagai nol pada halaman yang diuji.
- Status: **belum selesai** (P1). Perlu panel kualitas nutrisi per atribut dan label estimasi/karantina/tidak tersedia.