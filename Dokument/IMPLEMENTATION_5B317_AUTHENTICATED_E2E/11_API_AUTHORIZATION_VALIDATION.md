# 11 — API Authorization Validation

| Uji | Hasil |
|---|---|
| GET `/api/v1/profile` tanpa auth | 401 |
| POST `/api/v1/recommendations/keluarga` tanpa auth | 401 |
| GET `/api/v1/users` tanpa auth | 401 |
| GET `/api/v1/users` user biasa | 403 |
| GET `/api/v1/users` petugas SPPG | 403 |
| GET `/api/v1/users` admin | 200 |
| Login invalid | 401 |
| Login valid (user/admin/SPPG) | 200 |
| Profile CRUD akun uji | GET null 200; PUT 200; GET after 200 |
| Recommendation akun uji | 200 status ok |
| History/Shopping/Meal plan GET | 200 |

- Log lengkap: `logs/api_integration.json`; tidak ada token/kredensial dicatat.
- Endpoint admin `/api/v1/users` bukan `/admin/users` (path yang salah di percobaan awal menghasilkan 404; bukan bug aplikasi).