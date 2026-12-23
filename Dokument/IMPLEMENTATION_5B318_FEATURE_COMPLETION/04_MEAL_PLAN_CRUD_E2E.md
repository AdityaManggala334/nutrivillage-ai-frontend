# 04 — Meal Plan CRUD E2E

- API akun uji: `POST /api/v1/meal-plans` week e2e-5b318 hari senin slot sarapan recipe 60 → **201** id 96.
- `GET /meal-plans?week_id=e2e-5b318` → 200 count 1; upsert ulang → 201 note “uji e2e update”, tetap id 96; delete `entry_id=96` → 200; GET setelah delete count 0.
- Alokasi sesi/batas anggaran/formula tidak diubah; resep karantina tidak dipromosikan.
- Halaman `/meal-planner` browser 200 (Stage 5B.3.17); CRUD melalui klik form browser belum dijalankan — verifikasi utama via API + halaman.
- Log: `logs/api_crud_ai.json`.