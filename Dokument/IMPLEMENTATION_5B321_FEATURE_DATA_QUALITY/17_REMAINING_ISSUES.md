# 17 — Isu Tersisa & Caveat

Tanggal: 2026-12-21

| ID | Prioritas | Isu | Status | Catatan |
|---|---|---|---|---|
| C-01 | P1 | Provider AI nyata belum dikonfigurasi (`LLM_BASE_URL`/`LLM_API_KEY` kosong) | NOT_TESTED | Fallback 200 terverifikasi; perlu kredensial untuk uji nyata |
| C-02 | P1 | JWT secret produksi belum diprovisikan | NEEDS_USER_APPROVAL | Warisan 5B.3.20; tidak diubah pada stage ini |
| C-03 | P1 | Rotasi kunci ImageKit | NEEDS_USER_APPROVAL | Warisan 5B.3.20; tidak ada rotasi otomatis |
| C-04 | P2 | MySQL 8 / TiDB runtime test | NOT_TESTED | Tidak tersedia di lingkungan |
| C-05 | P2 | Migrasi P5 portabilitas hanya SQLite | Terbuka | Warisan 5B.3.20 |
| C-06 | P2 | CSP, Redis rate limit, request-ID, pagination | Terbuka | Warisan 5B.3.20 |
| C-07 | P2 | Audit kontras warna & screen reader manual | NOT_TESTED | Audit otomatis a11y lulus (28 halaman) |
| C-08 | P2 | Endpoint `/api/history/by-recipe/*` mengembalikan 401 pada tampilan resep publik tanpa sesi | Perilaku pra-ada | Menghasilkan noise konsol; tidak memblokir UI |
| C-09 | P3 | Kuota generate rekomendasi 5/jam/akun memicu 429 saat navigasi E2E cepat | Expected | Kebutuhan bisnis; bukan regresi |

Tidak ada isu P0/P1 baru yang terbuka pada fitur stage ini.
