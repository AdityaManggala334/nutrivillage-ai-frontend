# 02 — UI Kualitas Bahan (Identitas, Sumber, BDD)

Status: **VERIFIED**

## Yang dibangun
- Komponen `src/components/data-quality-panel.tsx` (baru) dirender di `recipe-detail.tsx` setelah `FoodSafetyNote`.
- Tiap bahan menampilkan identitas dari `final_ingredient_attributes` (nama asli, kelompok/subkelompok, kandidat latin + status, kondisi + status, status satuan, keputusan kanonik) dan status master/gizi/alergen/harga/lokal/eligibility apa adanya dari backend.
- Nilai yang tidak tersedia ditampilkan sebagai "Belum tersedia"/status netral; NULL tidak pernah dirender sebagai 0.
- Skema zod `src/schemas/ingredient-quality.ts`; helper label `src/lib/quality-display.ts`; field `ingredient_quality` ditambahkan di `src/schemas/domain.ts`, `src/server/backend-api.ts`, `src/server/recipes.ts`.

## Verifikasi
- API: `GET /api/v1/recipes/60` → 3 bahan; `GET /api/v1/recipes/154` → 7 bahan; setiap bahan membawa `attributes` (`logs/api_quality_e2e.json`).
- Browser: heading "Transparansi Kualitas Data" dan kartu bahan hadir pada 1440/768/390; tanpa overflow horizontal (`logs/browser_user_e2e.json`).
- Resep 154 (QUARANTINED) tetap menampilkan label karantina bersama panel kualitas.
- Artefak: `artifacts/desktop_data_quality_recipe60.png`, `tablet_data_quality_recipe60.png`, `mobile_data_quality_recipe60.png`, `desktop_data_quality_recipe154.png`.
