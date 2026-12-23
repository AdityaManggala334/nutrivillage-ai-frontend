# 03 — Authentication and Authorization

## Mekanisme yang direview
- Hashing bcrypt; verifikasi bcrypt; tidak ada password plaintext di DB/log.
- JWT HS256: access token 8 jam (`ACCESS_TOKEN_EXPIRE_MINUTES=480`), klaim `sub/name/email/role/created_at/tver`; setiap request memeriksa user DB, `is_active`, dan `token_version`.
- Refresh token: 30 hari, disimpan hash SHA256, dirotasi saat refresh; reuse token lama → cabut semua token + naikkan `token_version` → access token lama 401.
- Logout: frontend memanggil backend `all_devices=true`; cookie dihapus; kegagalan backend tidak menahan logout klien.
- Cookie: `nutrivillage_session` & `nutrivillage_role`, httpOnly, SameSite=Lax, Secure di production, path `/`.
- Middleware Next hanya pre-check cookie/role (bukan batas keamanan); layout server & backend tetap memverifikasi JWT/role.
- Proteksi halaman: `/dashboard` tanpa cookie → 307 `/login?redirect=%2Fdashboard&auth_error=1`; `/sppg` user biasa → redirect `/dashboard`.
- Rate limit in-memory: login per email 7/15m, per IP 30/15m, register 10/jam/IP; 429 + Retry-After.
- Tidak ada fitur reset password di API yang diaudit; halaman `/lupa-password` ada di build tetapi alur reset belum diuji (NOT_TESTED).

## Hasil uji isolasi (copy DB, source terbaru)
| Uji | Hasil |
|---|---|
| Login valid/tidak valid, session, logout | PASS (Stage 5B.3.17; backend tests 608 lulus) |
| Validasi 422 password tidak menggemakan nilai | PASS (source test) |
| `/api/v1/profile`, `/api/v1/users`, `/api/v1/ai/explain` tanpa auth | 401, 401, 401 |
| User biasa → `/api/v1/users` | 403 |
| Petugas SPPG → `/api/v1/users` | 403 |
| Admin → `/api/v1/users` | 200 |
| User biasa → `/api/v1/schools` | 403 |
| SPPG → `/api/v1/schools` & `/sppg/assignment-letter` | 200 |
| IDOR hapus meal plan milik user lain | 403; baris tetap ada |
| IDOR patch/delete item shopping milik user lain | 404; tidak berubah |
| Cross-org SPPG (officer kedua di copy DB): list sekolah | 200, hanya sekolah miliknya (`Sekolah Uji Org Lain`) |
| Cross-org GET/PATCH/groups sekolah org lain | 403, 403, 403 |
| Cross-org GET sekolah sendiri | 200 |
| Admin melihat seluruh sekolah | 200, 3 sekolah (copy) |

## Catatan
- Uji cross-org memakai database salinan terisolasi `/tmp/opencode/nv_5b319_iso.db`; data aktif tidak diubah.
- Proses live masih memuat kode pra-remediasi; restart terkontrol diperlukan agar handler validasi baru aktif.
- Bukti: `logs/authorization_iso.json`, `logs/api_integration.json` Stage 5B.3.17, `logs/pytest.log`.
