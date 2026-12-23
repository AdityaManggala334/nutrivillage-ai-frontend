# 10 — Production Configuration

Status saat ini: **development**, bukan konfigurasi produksi siap pakai (sesuai stage; tidak ada deploy).

## Backend
- `ENVIRONMENT=development`; `validate_production()` gagal cepat bila production + JWT default/kosong, MySQL lokal, MySQL tanpa CA TLS, seed demo aktif, atau CORS localhost.
- `DATABASE_URL` aktif SQLite; default kode MySQL lokal. `SEED_DEMO_ACCOUNTS=0`, `SEED_CONTENT=0`, `RESET_DATA=0`.
- `TRUST_PROXY=0` (aman default; wajib hanya true di belakang proxy tepercaya).
- `LLM_BASE_URL` kosong, `LLM_API_KEY` kosong, `LLM_REQUIRE_AUTH=true`, timeout 180s; fallback text bekerja; tidak ada provider palsu.
- ImageKit keys terisi di `.env` (mode 600); upload surat tugas bergantung ImageKit.
- Docs/OpenAPI/Redoc dinonaktifkan bila production; health `/health` aktif; belum ada `/ready`.
- Header keamanan backend aktif; CORS origin eksplisit.

## Frontend
- Next.js 15.5.25; `output: standalone`; `npm run build` sukses (log `logs/frontend_build.log`); server live port 3000.
- `.env.local` mode 600; `JWT_SECRET` masih default dev; `API_BASE_URL` lokal; `API_PREFIX=/api/v1`.
- Header keamanan: nosniff, X-Frame-Options DENY, Referrer-Policy strict-origin-when-cross-origin, Permissions-Policy, HSTS. CSP belum ada; `X-Powered-By: Next.js` terekspos.
- Cookie httpOnly/SameSite Lax/Secure saat `NODE_ENV=production`; frontend retry 3x dengan budget 8.5s untuk 429/502/503/504; body limit 1 MB.
- Peringatan Next: `next start` tidak kompatibel dengan `output: standalone`; gunakan `node .next/standalone/server.js` atau Dockerfile untuk produksi.

## Checklist sebelum produksi (belum dilakukan)
1. Set `ENVIRONMENT=production`; `JWT_SECRET` acak kuat sama di backend+frontend (bukan default).
2. Siapkan MySQL 8/TiDB teruji, `DATABASE_URL` TLS + `DATABASE_SSL_CA`; `SKIP_CREATE_DATABASE` sesuai provider; migrasi teruji.
3. Set `SEED_DEMO_ACCOUNTS=false`, `SEED_CONTENT=false`, `RESET_DATA=false`, `CORS_ORIGINS=https://domain`.
4. Rotasi seluruh kredensial development (JWT, ImageKit, LLM bila ada); pastikan `.env` tidak masuk artefak publik.
5. Reverse proxy HTTPS, HSTS di edge, rate limit terdistribusi (Redis) bila multi-instance, log terpusat, readiness check, rotasi log.
6. Build standalone, health check, backup, smoke test, rollback siap.
