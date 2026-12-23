# 03 — AI Explanation E2E

- `GET /api/v1/ai/health`: **200**.
- `POST /api/v1/ai/explain` (save=false): **200**, source **fallback**, model fallback, explanation 369 karakter — provider LLM tidak dikonfigurasi (`LLM_BASE_URL` kosong), fallback berjalan.
- `POST /api/v1/ai/explain-plan`: **200**, source **fallback**, explanation 328 karakter.
- Tidak ada perubahan ranking/bobot/nilai biaya/gizi/safety gate; AI hanya menerima konteks dari engine/backend.
- Tidak diuji: provider AI aktif, timeout/kegagalan provider eksternal, `/ai/explain/by-id` cache. Tidak ada klaim provider berhasil.
- Log: `logs/api_crud_ai.json`.