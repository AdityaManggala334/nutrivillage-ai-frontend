# 05 — Explore and Recipe E2E

- `/explore` authenticated: 200, katalog dimuat; screenshot `artifacts/desktop_explore.png`.
- `/recipes/154` (Acar Kuning Timun Wortel): 200; label “Karantina — tidak untuk rekomendasi” dan alasan karantina tampil; screenshot desktop `artifacts/desktop_recipe_quarantine.png`, mobile `artifacts/mobile_recipe_quarantine.png` (390×844).
- Status API resep: 120 final → 109 QUARANTINED, 8 DISPLAY_ONLY, 3 DEVELOPMENT_CALCULATION; legacy 57 tidak tercampur; status kualitas dan alasan eligibility tersedia.
- Informasi gizi/harga/alergen: halaman detail memuat section nutrisi, bahan, disclaimer harga, catatan keamanan, dan metadata kualitas; tidak ada NULL yang ditampilkan sebagai 0 pada halaman yang diuji (test suite + pemeriksaan halaman).
- Direct serving: API menyertakan `direct_serving_category`; halaman beranda/kartu menampilkan badge Saji langsung bila ada; aturan direct serving tidak diubah.
- Explore non-autentikasi/guest: `/explore` tanpa sesi dapat redirect ke login (307) sesuai auth middleware; tidak diuji sebagai guest penuh.