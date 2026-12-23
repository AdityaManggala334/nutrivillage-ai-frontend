# 12 — Deployment Readiness

Status: **siap secara prosedur dengan caveat; BELUM siap produksi penuh** sampai blocker di `17_REMAINING_ISSUES.md` selesai. Tidak ada deployment dilakukan.

## Urutan deployment (setelah persetujuan)
1. **Pra-deploy**: backup DB; verifikasi restore; freeze perubahan; siapkan `.env` produksi (secret kuat, CORS domain, DB TLS); pastikan `.env` mode 600 dan tidak di repo.
2. **Database**: siapkan MySQL 8/TiDB; jalankan migrasi teruji pada salinan; verifikasi `PRAGMA`/FK/indeks; jangan pakai `reset_data`/`seed`.
3. **Backend**: build/install dependensi; set `ENVIRONMENT=production`, `SKIP_CREATE_DATABASE` sesuai provider; jalankan uvicorn/gunicorn di belakang reverse proxy; pastikan docs/OpenAPI mati; health `/health` 200.
4. **Frontend**: `npm ci`; `npm run build` (standalone); jalankan `node .next/standalone/server.js` (bukan `next start`); set env `API_BASE_URL`, `API_PREFIX`, `JWT_SECRET`; verifikasi cookie Secure + HSTS via HTTPS.
5. **Reverse proxy**: TLS termination, HSTS, batas body/rate limit, teruskan header aman; jangan percaya `X-Forwarded-For` kecuali `TRUST_PROXY=true` di belakang proxy tepercaya.
6. **Verifikasi pasca-deploy**: login valid/invalid, RBAC user/admin/SPPG, health, recipes, recommendation, AI fallback, meal plan/shopping list, cek log tanpa secret.
7. **Observability**: log terpusat + rotasi, monitoring backup/disk, readiness check, alert.

## Artefak dan konfigurasi yang sudah ada
- `Dockerfile`, `DEPLOY.md`, `vercel.json`, `next.config.ts` (headers, images, standalone), `scripts/start.sh`, konfigurasi TLS DB.
- `settings.validate_production()` sudah menolak konfigurasi berbahaya.
- Build production frontend Stage 5B.3.19 sukses.

## Catatan
- Server live saat ini tetap proses development lama; remediasi source belum di-reload.
- Dokumentasi `.env` tidak boleh ikut artefak; backup DB dan `.env` sudah 600.
