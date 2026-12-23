# 08 — Formula Regression Report

- Formula tidak diubah. Nilai dipertahankan: `BOBOT_GOAL` hemat 30/40/15/15, tinggi-protein 50/20/15/15, rendah-lemak 45/25/15/15, pangan-lokal 30/20/35/15; `BOBOT_SAW_BAKU` N/A/M/L = 40/30/15/15; `BATAS_LEMAK_PCT=0.30`.
- Alokasi sesi `BOBOT_ENERGI_SESI` dan `BOBOT_ANGGARAN_SESI`: 0.20/0.10/0.35/0.10/0.25.
- `nutrition_core.py`, `recommender.py` formula tidak diubah; perubahan hanya gate kandidat final (Stage 5B.3.14) dan pembacaan data.
- Backend regression suite 606 passed termasuk test formula/recommender/SAW/ANDIL/GGL/biaya.