# Stage 5B.3.17 — Full Authenticated E2E & Feature Integration

Tanggal: 2026-12-21T02:58:38  
Status akhir: **PASS_WITH_CAVEATS**

## Hasil utama
- Auth browser E2E: login salah ditolak (401), login akun dev sementara berhasil → redirect onboarding, session persistence setelah reload, logout berhasil, halaman tanpa auth redirect 307 ke login.
- Browser E2E terautentikasi (desktop + mobile): dashboard, profile, explore, detail resep karantina (label “Karantina — tidak untuk rekomendasi”), meal planner, history, shopping list, favorites — semua 200 tanpa crash; error API hanya 401 yang disengaja dari login salah.
- API integration dengan akun dev sementara: GET profile awal null; PUT profile membuat 1 anggota (200); GET profile setelah tersimpan; POST rekomendasi keluarga status **ok** (200); GET history 1; GET shopping list 200; GET meal plans 200; akses tanpa auth 401; user biasa ke endpoint admin `/users` 403; admin 200; SPPG 403 pada admin dan profile 200.
- Regression: backend full pytest **606 passed, 2 warnings** (87.88s); frontend typecheck exit 0 (no frontend code changes pada stage ini; production build dari Stage 5B.3.16 tetap berlaku dan dipakai server produksi port 3000).
- Tidak ada perubahan formula, dataset final/UJI, legacy, atau histori pengguna lama. Database berubah karena data uji sementara (users 7→8, profiles 5→6, family_members 9→10, recommendations 30→31, history_entries 30→31); backup tersedia.

## Caveat / belum diuji
- AI explanation (`/ai/explain*`) browser E2E tidak dijalankan.
- Pembuatan/perubahan meal plan dan shopping list via UI tidak dijalankan; halaman berhasil dimuat dan API GET berhasil, backend tests mencakup fitur.
- Alur SPPG lengkap (dashboard/sekolah/meal planner/shopping list SPPG) belum dijalankan; hanya login SPPG, profile, dan authorization check.
- Registration via browser UI tidak dijalankan; registrasi via API dilakukan untuk membuat akun uji sementara; kredensial tidak dicatat di laporan.
- Full browser E2E belum mencakup semua kondisi VERIFIED/ESTIMATED/UNVERIFIED/UNKNOWN/DISPLAY_ONLY/NULL di setiap halaman; status QUARANTINED/DISPLAY_ONLY/DEVELOPMENT resep terverifikasi di API/halaman detail.
- MySQL/TiDB belum diuji; build production tidak dijalankan ulang karena tidak ada perubahan frontend pada stage ini.