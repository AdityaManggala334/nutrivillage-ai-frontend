# 11 — Observability and API Hardening

## Yang ditambahkan/diverifikasi
- **`GET /ready`** ditambahkan di `app/main.py`: menjalankan `SELECT 1` via sesi DB; 200 `{"status":"ready","database":"ok"}`; error DB → 503 `{"detail":"Database belum siap."}` tanpa detail internal. Terverifikasi live 200.
- `/health` tetap ringan (`status/service`), tidak membocorkan konfigurasi.
- Validasi error 422 sudah diredaksi (lihat laporan 05); CORS diperketat; `X-Powered-By` dimatikan.
- Log live backend/frontend dipindai: tidak ada password/token/Bearer/email/traceback; sentinel 422 juga 0 kemunculan. Bukti `logs/runtime_422_after_restart.json` dan scan Stage 5B.3.19.
- `/ready` tidak memerlukan autentikasi (readiness probe) dan tidak membocorkan kredensial/URL.

## Belum ditambahkan (caveat)
- Request ID/korelasi log, structured JSON logging, authentication/admin audit log, rotasi log otomatis, metrik/monitoring proses/disk/backup belum ada.
- Tidak ada pagination baru: endpoint list (resep 120, users, dll.) masih mengembalikan array penuh; perubahan kontrak tidak dilakukan agar backward-compatible. Rekomendasi: tambah query `limit/offset` additive + test regresi sebelum data membesar.
- Format error tetap `detail` FastAPI; error 5xx generik; tidak ada stack trace di respons yang diuji.
- Status: `/ready` + hardening API **VERIFIED**; observability lanjutan & pagination **OPEN (P2)**.
