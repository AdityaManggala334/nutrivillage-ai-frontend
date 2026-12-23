# 02 — Security Audit

Tanggal: 2026-12-21T03:25:50. Cakupan: backend FastAPI, frontend Next.js, konfigurasi, database, log. Tidak ada eksploitasi terhadap sistem eksternal.

## Ringkasan temuan
| ID | Risiko | Temuan | Status |
|---|---|---|---|
| F-01 | P1 | Respons 422 validasi menggemakan `input` field sensitif (password) — terbukti pada proses live dan TestClient pra-fix | **REMEDIATED di source** (`app/main.py`), diuji 608 pytest + TestClient; live PID 519607 perlu restart terkontrol |
| F-02 | P1 | `PRAGMA foreign_keys=0` pada SQLite → FK tidak ditegakkan walau didefinisikan | **REMEDIATED di source** (`app/db/session.py`), diuji; live perlu restart terkontrol |
| F-03 | P1 | `backup_db_20261214-005406/.env` mode 644 memuat kredensial ImageKit; backup DB juga 644 | **REMEDIATED (permission)** semua .env lokal dan backup DB diubah ke 600; kredensial disarankan dirotasi bila workspace pernah dibagikan |
| F-04 | P1 | `JWT_SECRET` masih nilai pengembangan (placeholder) di `.env` backend dan `.env.local` frontend; frontend tidak punya guard produksi seperti backend | **OPEN — deployment blocker**; wajib set secret acak kuat yang sama sebelum produksi (tidak dirotasi otomatis) |
| F-05 | P1 | MySQL 8 / TiDB belum tersedia dan belum diuji; migrasi P5 SQLite-only | **NOT_TESTED / BLOCKED untuk klaim kompatibilitas**; lihat laporan 07 |
| F-06 | P2 | Rate limiter in-memory per proses; tidak berlaku lintas instance | OPEN — pindah ke Redis bila multi-instance |
| F-07 | P2 | Tidak ada readiness endpoint terpisah, request ID, structured logging, rotasi log, audit log auth | OPEN — rekomendasi observability |
| F-08 | P2 | Frontend tidak punya CSP; `X-Powered-By: Next.js` terekspos; HSTS dikirim juga di HTTP lokal | OPEN — CSP perlu uji agar tidak memblokir Next inline script |
| F-09 | P2 | List API utama tidak berpaginasi (resep 120, users, dsb.) | OPEN — risiko performa saat data membesar |
| F-10 | P3 | CORS `allow_methods/headers=*` dengan credentials; origin dibatasi eksplisit | OPEN — persempit method/header di produksi |
| F-11 | P3 | Path CA TLS tetap `/tmp/nutrivillage-db-ca.pem` | OPEN — gunakan file sementara aman/izin ketat |
| F-12 | P3 | Next `output: standalone` tetapi server dev dijalankan `next start` (peringatan Next) | OPEN — deployment gunakan `node .next/standalone/server.js` atau Dockerfile |

## Kontrol positif yang terverifikasi
- Password disimpan sebagai hash bcrypt; password tidak muncul di log live (scan pola JWT/Bearer/password/email: 0).
- JWT HS256 dengan `token_version`; access token 8 jam; refresh token acak di-hash, rotasi + deteksi reuse mencabut semua sesi dan menaikkan `token_version`; logout frontend memanggil `all_devices=true`; cookie sesi `httpOnly`, `SameSite=Lax`, `Secure` saat production.
- RBAC backend berbasis database (bukan hanya tombol UI): `require_roles`; admin-only `/users`; SPPG hanya sekolah milik officer; user biasa 403 untuk `/schools`; tanpa auth 401. IDOR meal plan → 403 dan data tetap; shopping item milik user lain → 404 (isolated copy).
- Rate limit login 7/email/15 menit, 30/IP/15 menit, register 10/IP/jam, AI 30/user/jam; 429 dengan `Retry-After`.
- Validasi upload: surat tugas maks 2 MB, ekstensi + signature magic bytes; impor CSV admin-only, batas jumlah/ukuran file, `terapkan=false` default dry-run.
- Header keamanan backend: `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`, `Permissions-Policy`; frontend: nosniff, DENY, strict-origin-when-cross-origin, Permissions-Policy, HSTS.
- CORS: origin `http://localhost:3000` diizinkan; origin `https://evil.example` ditolak preflight 400 tanpa `Access-Control-Allow-Origin`.
- Docs/OpenAPI dinonaktifkan otomatis bila `ENVIRONMENT=production`; di development `/docs` 200.
- Tidak ada `eval/exec/pickle/yaml.load`; query SQL dinamis hanya nama tabel dari metadata pada CLI reset, bukan input pengguna; React escaping dipakai (hanya theme script statis yang memakai `dangerouslySetInnerHTML`).
- Secret scan static bundle: `.next/static` 0 kecocokan JWT secret/ImageKit/LLM key; secret hanya ada di server chunks (memang diperlukan verifikasi JWT server-side).

## Bukti
`logs/api_contract_audit.json`, `logs/authorization_iso.json`, `logs/api_contract_checks.json`, log live (scan tanpa output sensitif), `logs/frontend_build.log`.
