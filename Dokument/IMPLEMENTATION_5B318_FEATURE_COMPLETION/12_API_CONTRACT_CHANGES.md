# 12 — API Contract Changes

- Stage 5B.3.18: **tidak ada perubahan API/backend/frontend code**; field additive Stage 5B.3.16 tetap berlaku.
- API yang diuji: `/ai/health`, `/ai/explain`, `/ai/explain-plan`, `/meal-plans` GET/POST/DELETE, `/shopping-list` GET/POST/PATCH/DELETE, `/recipes` (development ids 60/61/108), auth, profile, users authorization.
- Kontrak lama dipertahankan; tidak ada breaking change.
- Field yang masih perlu ditambahkan/di-join: status agregat bahan admin dari final_ingredient_attributes; endpoint publik domain kualitas lengkap; UI domain lainnya.