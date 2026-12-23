# 10 — Remaining Security Hardening

## CORS
- Sebelumnya `allow_methods=["*"]`, `allow_headers=["*"]`. Diperketat menjadi:
  - origins: `http://localhost:3000,http://127.0.0.1:3000` (eksplisit)
  - methods: `GET, POST, PUT, PATCH, DELETE, OPTIONS`
  - headers: `Authorization, Content-Type, Accept`
  - credentials: true (origin tetap eksplisit)
- Uji runtime: preflight origin lokal 200, `Access-Control-Allow-Origin: http://localhost:3000`, `allow_methods` enumerasi (bukan `*`), `allow_headers` enumerasi; origin `https://evil.example` 400 tanpa allow-origin.
- Bukti `logs/runtime_api.json`.

## Header HTTP
- Backend: nosniff, X-Frame-Options DENY, Referrer-Policy no-referrer, Permissions-Policy; terverifikasi live.
- Frontend: nosniff, DENY, strict-origin-when-cross-origin, Permissions-Policy, HSTS; `poweredByHeader: false` ditambahkan (response `X-Powered-By` hilang pada uji start port 3001).
- CSP **belum diaktifkan**: Next memakai inline script hydration/theme; CSP agresif berisiko memblokir frontend. Status: **NOT_ADDED / needs separate tested rollout**.
- HSTS tetap dikirim; di production wajib di belakang HTTPS/reverse proxy.

## Rate limiting
- Backend in-memory (`app/core/ratelimit.py`, lock + bucket per proses): login 7/email/15 menit, 30/IP/15 menit, register 10/IP/jam, AI 30/user/jam, 429 + Retry-After.
- Risiko multi-worker/multi-instance: kuota tidak berbagi; bypass dengan beberapa instance/restart.
- Redis tidak ditambahkan (tidak ada infrastruktur/dependensi wajib baru); status **deployment caveat** — gunakan Redis/API gateway rate limit saat multi-instance.

## Lain-lain
- Auth cookie httpOnly/SameSite/Secure(prod), bcrypt, JWT tervalidasi, RBAC backend, IDOR/cross-org tested pada Stage 5B.3.19 + runtime RBAC Stage ini.
- Validasi upload/CSV tetap; tidak ada perubahan kontrak.
- Status: hardening utama **VERIFIED**; CSP & rate limit terdistribusi **OPEN (P2)**.
