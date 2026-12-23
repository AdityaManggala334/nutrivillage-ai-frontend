# 11 — AI Provider E2E

Status: **NOT_TESTED** (provider nyata); fallback **VERIFIED**

## Fakta lingkungan
- `LLM_BASE_URL` dan `LLM_API_KEY` kosong pada backend live (PID 933242) maupun stack isolasi; tidak ada pemanggilan provider eksternal.
- `GET /api/v1/ai/health` live: `status=disabled`, `base_url=""`, `models=[]`, detail "LLM_BASE_URL belum diisi — endpoint memakai teks fallback."

## Verifikasi fallback (stack isolasi 8001)
- `GET /api/v1/ai/health` → 200 `status=disabled`.
- `POST /api/v1/ai/explain` → 200 `source=fallback`, `model=fallback`, `latency_ms=0`.
- `POST /api/v1/ai/explain-plan` → 200 `source=fallback`.
- `POST /api/v1/ai/explain/by-id` (recipe 60) → 200 `source=fallback`, `saved_id=4` (hanya DB isolasi).
- Bukti: `logs/ai_provider_e2e.json`.

## Caveat
- Validasi kualitas jawaban, timeout, retry, dan biaya provider nyata tidak dapat diuji tanpa kredensial; tetap NEEDS_USER_APPROVAL. Tidak ada perubahan kode AI pada stage ini.
