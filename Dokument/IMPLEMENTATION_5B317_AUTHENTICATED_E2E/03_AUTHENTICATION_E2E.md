# 03 — Authentication E2E

| Uji | Hasil | Bukti |
|---|---|---|
| Login kredensial salah | **PASS** — tetap di /login, pesan error tampil; API mengembalikan 401 | logs/e2e_browser.json (login_invalid), api log (unauth) |
| Login akun dev sementara | **PASS** — 200, redirect onboarding/welcome | logs/e2e_browser.json |
| Session persistence | **PASS** — reload /dashboard tetap login | logs/e2e_browser.json |
| Logout | **PASS** — tombol Keluar mengakhiri sesi, redirect /login | logs/e2e_browser.json |
| Proteksi halaman tanpa auth | **PASS** — GET /dashboard tanpa cookie → 307 ke /login?redirect=... | curl evidence |
| API tanpa auth | **PASS** — GET /profile 401; POST /recommendations/keluarga 401 | logs/api_integration.json |
| Registration browser UI | **NOT_TESTED** — registrasi via API 201 untuk akun uji; UI form tidak diisi | api log |
| Session expired | **NOT_TESTED** khusus refresh token expired; backend test suite mencakup auth/session | logs/pytest.log |