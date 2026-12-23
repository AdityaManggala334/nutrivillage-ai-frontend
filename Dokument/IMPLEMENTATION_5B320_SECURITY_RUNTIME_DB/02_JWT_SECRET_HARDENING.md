# 02 — JWT Secret Hardening

## Audit arsitektur
- Backend: `JWT_SECRET` dibaca dari environment/`.env` melalui `Settings`; dipakai `app/core/security.py` untuk menandatangani dan memverifikasi access token HS256. Refresh token adalah token acak yang di-hash di DB, bukan JWT.
- Frontend: `JWT_SECRET` **dibutuhkan server-side** oleh `src/server/auth.ts` (`server-only`) untuk verifikasi JWT backend pada server components/route handler; tidak ada pemakaian di komponen klien dan tidak ada `NEXT_PUBLIC_JWT_SECRET`. Ini alasan arsitektur yang sah, bukan secret baru.
- Sebelum remediasi: backend hanya menolak kosong/default; frontend memakai fallback default tanpa guard. Active `.env`/`.env.local` masih memakai placeholder development (tidak dirotasi otomatis).

## Remediasi source
- Backend `app/core/config.py`: kebijakan `jwt_secret_problem()` menolak production bila kosong, default development, placeholder (`change-me`, `changeme`, `example`, `placeholder`, `your-`, `ganti`), panjang < 32 karakter, karakter unik < 12, atau < 2 jenis karakter. Pesan error hanya menyebut nama konfigurasi dan alasan, tidak pernah nilainya. `Settings.validate_production()` memanggil kebijakan ini; `lifespan` FastAPI sudah memanggil `validate_production()` saat startup.
- Frontend `src/lib/jwt-secret-policy.ts`: kebijakan yang sama; `requireProductionJwtSecret()` dipanggil oleh `next.config.ts` pada fase `PHASE_PRODUCTION_SERVER` (fail-fast saat `next start`), dan `getJwtSecret()` di `server/auth.ts` memvalidasi lagi secara lazy pada runtime production. Mode development tetap memakai fallback development.
- `next.config.ts`: `poweredByHeader: false`; konfigurasi sebelumnya dipertahankan.

## Pengujian
| Uji | Hasil |
|---|---|
| Backend production + secret kosong | Ditolak; exit 1; pesan `JWT_SECRET ... kosong` (log `logs/backend_startup_guard.log`) |
| Backend production + default (`len 33`) | Ditolak; exit 1; pesan `masih memakai default development` |
| Backend production + `short` (5) | Ditolak; `minimal 32 karakter` |
| Backend production + placeholder (44) | Ditolak; `terdeteksi placeholder` |
| Backend production + valid acak | Diterima (`VALID_CONFIG_ACCEPTED`) |
| Backend unit test 9 kasus (`test_auth_session.py`) | Lulus |
| Frontend production + default `.env.local` (`next start -p 3001`) | Ditolak; exit 1; `JWT_SECRET masih memakai default development` (`logs/frontend_startup_guard.log`) |
| Frontend production + valid acak sementara (`next start -p 3001`) | Start 200 `/login`; header security ada; tanpa `X-Powered-By`; proses dihentikan setelah uji |
| Frontend policy Node 7 kasus | Lulus (`logs/frontend_policy_test.log`) |
| Bundle scan `.next/static` | 0 hit untuk JWT secret; server chunks/standalone memuat secret karena verifikasi server-side (bukan public static) |
| Bundle scan ImageKit private key | 0 hit di frontend static/server |

## Provisioning yang masih diperlukan (NEEDS_USER_APPROVAL)
- Production belum memiliki secret acak kuat. Jangan deploy dengan `.env` development.
- Buat secret acak minimal 32 karakter (disarankan 48+ byte base64/urlsafe), simpan di secret manager backend & frontend dengan nilai identik, set `ENVIRONMENT=production`; mulai backend dan frontend, verifikasi login/logout/RBAC.
- Rotasi secret aktif akan mencabut semua access/refresh token lama (perlu rencana logout/komunikasi pengguna); **tidak dilakukan otomatis**.
- Status: **source VERIFIED; runtime guard VERIFIED; secret production provisioning PENDING / NEEDS_USER_APPROVAL**.
