# 08 — API Contract Audit

## Cakupan
- OpenAPI development: 76 path, 111 operasi; prefix `/api/v1` (75 path) + `/health`.
- Modul: auth, account, users, schools, budget, master katalog, market, content, profile, recipes, history, planning (meal plan/shopping list), AI, recommendations, admin import, lapangan, SPPG documents.
- Kontrak lama dipertahankan; tidak ada perubahan endpoint/response breaking pada Stage 5B.3.19.

## Status/response yang diverifikasi
| Uji | Hasil |
|---|---|
| `GET /health` | 200 `{"status":"ok","service":"NutriVillage AI API"}` |
| `GET /api/v1/recipes` | 200; 120 final; 109 QUARANTINED / 8 DISPLAY_ONLY / 3 DEVELOPMENT_CALCULATION |
| `GET /api/v1/recipes/999999` | 404 `{"detail":"Resep tidak ditemukan."}` |
| `GET /api/v1/profile` tanpa auth | 401 `{"detail":"Token autentikasi tidak ditemukan."}` |
| `POST /api/v1/ai/explain` tanpa auth | 401 |
| `GET /api/v1/users` user/SPPG/admin | 403/403/200 |
| `PUT /health` | 405 |
| Malformed JSON ke login | 422 |
| Email/password invalid | 422 (source: tanpa menggemakan password; live lama masih menggemakan — lihat F-01) |
| CORS origin lokal | 200/preflight allow origin `http://localhost:3000`, credentials true |
| CORS origin asing | 400, tanpa allow-origin |
| `/docs` | 200 di development; kode menonaktifkan di production |
| `/ready`, `/readiness` | 404 (belum ada readiness endpoint terpisah) |

## Temuan kontrak
- Format error FastAPI konsisten `{"detail": ...}`; 422 berupa daftar error validasi (setelah remediasi field sensitif `input` dihapus untuk password/token/api_key/secret).
- List endpoint utama tidak berpaginasi; 200 mengembalikan array penuh — perlu pagination bila data produksi besar.
- Dokumentasi API dimatikan di production (baik); tidak ada versi selain `/api/v1`.
- Health endpoint tidak membocorkan konfigurasi internal.
- Frontend proxy `backendErrorResponse`: 4xx diteruskan pesan, 5xx dipetakan ke 502 generik; body JSON dibatasi 1 MB; error tak terduga 500 generik.

Bukti: `logs/api_contract_audit.json`, `logs/api_contract_checks.json`, `logs/authorization_iso.json`.
