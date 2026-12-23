# 10 — SPPG Browser E2E

Status: **VERIFIED**

Lingkungan: akun petugas SPPG dev pada DB isolasi; frontend 3001 + backend 8001.

## Hasil alur
- Login petugas → redirect `/sppg/onboarding`; halaman `/sppg`, `/sppg/schools`, `/sppg/schools/1`, `/sppg/explore`, `/sppg/meal-planner`, `/sppg/shopping-list`, `/sppg/settings` semua HTTP 200 dan ter-render.
- CRUD sekolah via browser: buat "SD Uji E2E 5321" (persisten setelah reload), ubah menjadi "SD Uji E2E 5321 Diubah" (persisten), hapus (persisten hilang).
- Meal planner SPPG: ganti komponen Makanan pokok hari Senin dua kali ("Butter Rice / Nasi Mentega Jagung" → "Kentang Kukus / Rebus"), keduanya persisten setelah reload; hapus komponen → tombol "Pilih …" kembali (kosong).
- Shopping list turunan SPPG (read-only): setelah menu tersusun, halaman menampilkan "Total estimasi bahan pangan", 12 baris bahan, dan catatan bahwa hitungan hanya mencakup biaya bahan pangan (bukan operasional). Screenshot `artifacts/desktop_sppg_shopping_list_5321.png`.
- Mobile 390: `/sppg` tanpa overflow horizontal (`artifacts/mobile_sppg_dashboard_5321.png`).
- Otorisasi API: petugas → `/schools` 200, `/sppg/assignment-letter` 200, `/users` 403; pengguna biasa → `/schools` 403, `/users` 403; tanpa token → 401. Pengguna biasa yang membuka `/sppg` dialihkan ke `/dashboard`.
- Kuota generate rekomendasi SPPG 5/jam/akun terverifikasi: navigasi cepat memicu 429 pada `/api/recommendations/sppg` (perilaku diharapkan, tidak memblokir alur).

## Bukti
- `logs/browser_sppg_e2e.json` + `.stdout`; screenshot: `desktop_sppg_dashboard_5321.png`, `desktop_sppg_schools_5321.png`, `desktop_sppg_meal_planner_5321.png`, `desktop_sppg_shopping_list_5321.png`, `mobile_sppg_dashboard_5321.png`, `mobile_sppg_schools_a11y_5321.png`.
- Catatan: `browser_sppg_e2e_fatal.txt` adalah kegagalan skrip awal (label aria "Makanan pokok" belum dipakai di locator), bukan kegagalan aplikasi; dipertahankan sebagai jejak.
