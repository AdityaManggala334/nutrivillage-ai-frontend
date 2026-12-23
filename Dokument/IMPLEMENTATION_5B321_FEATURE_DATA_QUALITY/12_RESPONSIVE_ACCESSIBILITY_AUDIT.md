# 12 — Audit Responsif & Aksesibilitas

Status: **PARTIALLY_VERIFIED** (otomatis lulus; manual tidak dijalankan)

## Cakupan otomatis
- 28 kombinasi halaman/viewport: pengguna (`/login`, `/recipes/60`, `/meal-planner`, `/shopping-list`, `/history`, `/profile`) pada 1440×900, 768×1024, 390×844; SPPG (`/sppg`, `/sppg/schools`, `/sppg/meal-planner`, `/sppg/shopping-list`, `/sppg/settings`) pada 1440×900 dan 390×844.
- Pemeriksaan: overflow horizontal, elemen interaktif tanpa nama aksesibel, `<img>` tanpa `alt`, input tanpa label/aria, jumlah `<h1>`, skip-link, atribut `lang`.

## Hasil
- 28 halaman, 0 isu: overflow 0, unnamed 0, img tanpa alt 0, input tanpa label 0, `h1` tepat satu di semua halaman, skip-link hadir di semua halaman, `lang="id"` di semua halaman.
- Panel kualitas data juga diuji terpisah di 1440/768/390: semua bagian hadir, tanpa overflow, 0 elemen interaktif tanpa nama.
- Bukti: `logs/responsive_a11y_audit.json`, `logs/responsive_a11y_summary.json`, screenshot `artifacts/mobile_recipe60_a11y_5321.png`, `mobile_sppg_schools_a11y_5321.png`, `mobile_data_quality_recipe60.png`, `tablet_data_quality_recipe60.png`.

## Tidak diuji
- Kontras warna terukur (axe/Pa11y), navigasi keyboard menyeluruh, dan uji pembaca layar manual tidak dijalankan pada stage ini; status tetap PARTIALLY_VERIFIED.
