# 05 — Runtime 422 Redaction

## Uji live (setelah restart PID 891083)
Sentinel khusus (bukan credential asli):
- `password` 6 karakter `S5B3!7` (di bawah min_length 8)
- `refresh_token` 10 karakter `S5B320TOK` (di bawah min_length 32)

| Endpoint | Status | Sentinel di response | `input` field sensitif |
|---|---:|---|---|
| `POST /api/v1/auth/login` password pendek | 422 | false | false |
| `POST /api/v1/auth/register` password pendek | 422 | false | false |
| `POST /api/v1/auth/refresh` token pendek | 422 | false | false |

- Scan log backend `~/.nutrivillage/backend-8000.log`: 0 kemunculan sentinel password/token.
- Response tidak memuat password, token, JWT secret, API key, database URL, atau path internal; `detail` tetap berisi daftar error validasi dengan `loc/msg/type` tanpa `input` untuk field sensitif.
- Uji sebelum restart (proses 883163, kode baru) dan sesudah restart (PID 891083) keduanya PASS. Bukti: `logs/runtime_422_after_restart.json`, `logs/runtime_api.json`.
- Sebelum remediasi, proses lama PID 519607 menggemakan `input` password pada 422; sekarang sudah tidak.

## Status: **RUNTIME_VERIFIED**
- Handler `RequestValidationError` di `app/main.py` aktif di runtime.
- Sentinel tidak ditulis ke response/log; tidak ada data pengguna asli dipakai.
