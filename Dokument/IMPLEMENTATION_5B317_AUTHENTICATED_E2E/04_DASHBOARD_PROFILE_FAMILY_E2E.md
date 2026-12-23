# 04 — Dashboard, Profile, Family E2E

- `/dashboard` setelah login: 200, data pengguna tampil, tidak ada crash; screenshot `artifacts/desktop_dashboard.png`.
- `/profile` (browser): 200, halaman profil terbaca; screenshot `artifacts/desktop_profile.png`.
- Update profil via API akun uji: `PUT /api/v1/profile` 200, membuat 1 anggota (nama/umur 30/gender/tinggi/berat/aktivitas), `daily_budget=50000`, `GET /profile` setelahnya 200 dengan 1 anggota → persistensi terverifikasi.
- Validasi input: test suite backend mencakup validasi profile/keluarga (606 passed); E2E browser pengisian form onboarding keluarga belum dijalankan.
- Penghapusan anggota uji tidak dilakukan; data uji tetap ada dan terdokumentasi. Akun user asli tidak diubah.
- Navigasi sidebar/modul: dashboard → profile/explore/meal-planner/history/shopping-list/favorites 200 (lihat 00 dan logs).