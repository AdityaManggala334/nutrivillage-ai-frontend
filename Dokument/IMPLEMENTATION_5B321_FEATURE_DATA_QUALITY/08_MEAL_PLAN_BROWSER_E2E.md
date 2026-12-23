# 08 — Meal Planner Browser E2E

Status: **VERIFIED**

Lingkungan: stack terisolasi `http://localhost:3001` (frontend) + `http://127.0.0.1:8001` (backend) dengan DB salinan `/tmp/opencode/nv_5b321_e2e.db`. Akun uji sementara hanya ada di DB isolasi.

## Skenario & hasil
- Login pengguna uji → redirect onboarding (kode 200).
- Buat menu "Acar Kuning Timun Wortel" di slot → terlihat; tetap ada setelah reload.
- Ganti menu menjadi "Ayam Bakar Madu Kecap" → menu lama hilang, menu baru tampil setelah reload.
- Hapus menu → tidak ada setelah reload.
- Tidak ada overflow horizontal; tangkapan layar `artifacts/desktop_meal_planner_e2e.png`.
- Bukti mesin: `logs/browser_user_e2e.json` (flow `meal_plan_create`, `meal_plan_edit_replace`, `meal_plan_delete`), log backend `logs/backend_e2e_8001.log`.

## Catatan
- Error konsol/401 yang tercatat hanya dari endpoint `/api/history/by-recipe/*` saat halaman resep publik dibuka tanpa sesi (perilaku pra-ada).
