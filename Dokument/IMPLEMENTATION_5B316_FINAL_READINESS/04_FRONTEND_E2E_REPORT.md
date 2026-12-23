# 04 — Frontend E2E Report

- Tool: Playwright (cache npx global) + Brave headless; script `/tmp/opencode/e2e_5b316.cjs`; log `logs/e2e_smoke.json`, screenshot `artifacts/e2e_*.png`.
- Hasil smoke:
  - `/` — 200, judul NutriVillage, konten login terdeteksi.
  - `/login` — 200, judul “Masuk / Daftar | NutriVillage AI”.
  - `/recipes/154` (Acar Kuning Timun Wortel) — 200, label “Karantina — tidak untuk rekomendasi” dan alasan karantina tampil.
  - Viewport mobile 390×844 `/recipes/154` — 200, label karantina tetap tampil.
- Tidak ada runtime crash pada halaman yang diuji.
- Belum dilakukan: login dengan akun dev, dashboard, profil keluarga, explore terautentikasi, alur rekomendasi lengkap, penjelasan AI, meal plan, history, shopping list, SPPG E2E. Ini dicatat sebagai caveat; tidak diklaim lulus.