# 15 — Integritas Formula

Status: **VERIFIED** (tidak ada perubahan formula)

## Konstanta diverifikasi di kode & DB
- SAW bobot default: `BOBOT_SAW_BAKU = {N: 0.40, A: 0.30, M: 0.15, L: 0.15}`; `system_config`: weight_nutrition 0.4, weight_budget 0.3, weight_seasonal 0.15, weight_local 0.15.
- Bobot tujuan: hemat 0.30/0.40/0.15/0.15; tinggi-protein 0.50/0.20/0.15/0.15; rendah-lemak 0.45/0.25/0.15/0.15; pangan-lokal 0.30/0.20/0.15/0.35.
- `BATAS_LEMAK_PCT = 0.30`.
- Alokasi sesi energi & anggaran: 0.20 / 0.10 / 0.35 / 0.10 / 0.25; `CAP_SELINGAN_SESI = 0.15`.
- `SLOT_SHARE` (pokok/hewani/nabati/sayur/buah/susu), `BOBOT_MIKRO=0.30`, `BONUS_PREFERENSI=0.20`, `PENALTI_VARIASI=0.85`, `GIZI_MINIMUM=0.40`, `BATAS_GULA_G=15.0` tidak berubah.
- `MEAL_SHARES` 3/4/5 kali makan tidak berubah.

## Perubahan stage ini
- Tidak ada perubahan pada modul rekomendasi, gizi, harga, alergen, eligibility, direct serving, dedup, atau safety gate. Kode baru (`recipe_quality.py`) hanya membaca tabel dan mengembalikan status/nilai apa adanya.
- Seluruh tes formula/rekomendasi dalam regresi penuh lulus (628 passed).
