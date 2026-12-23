# 04 — Backend Runtime Activation

## Identifikasi proses
- Proses lama: PID **519607**, mulai 2026-12-21 01:31:08, command `.venv/bin/python .venv/bin/uvicorn app.main:app --host 127.0.0.1 --port 8000`, cwd `.../nutrivillage-ai-backend-main`, PPID 999 (systemd --user, scope Konsole), tidak ada unit systemd khusus. Proses tidak dapat dianggap memuat remediasi source.
- Mekanisme: proses dijalankan manual dari terminal; tidak ada supervisor/systemd unit. Restart dilakukan manual terkontrol: backup DB pre-restart (`e9f47523dcb38acaac640aba01ddb042a4c915268ffb9206df8ac8a2bdf5cf03`) → `SIGTERM` PID lama → tunggu berhenti dan port bebas → start ulang command yang sama dengan `nohup ... >> ~/.nutrivillage/backend-8000.log 2>&1 &` dari cwd backend → tunggu health → catat PID baru.
- Proses baru: PID **891083**, mulai 2026-12-21 06:01:48, command sama, cwd sama. (Sebelum restart final ini, proses baru PID 883163 sudah teramati melayani `/ready`; proses tersebut dihentikan terkontrol lalu diganti PID 891083 agar bukti restart eksplisit.)
- Frontend live PID 510573 tidak dihentikan; `/login` tetap 200.

## Verifikasi startup
- Log startup baru: `Application startup complete. Uvicorn running on http://127.0.0.1:8000`; tidak ada error/traceback baru.
- `/health` 200 `{"status":"ok","service":"NutriVillage AI API"}`.
- `/ready` 200 `{"status":"ready","database":"ok"}` — endpoint ini **baru** di Stage 5B.3.20, sehingga membuktikan proses live menjalankan source terbaru.
- `/api/v1/recipes` 200, 120 menu final (109/8/3); `/api/v1/ai/health` 200.
- Live 422 sentinel setelah restart: lihat `05_RUNTIME_422_REDACTION.md` (semua tidak membocorkan sentinel).

## Status: **RUNTIME_VERIFIED**
- PID 519607 sudah mati; PID 891083 hidup dan memuat remediasi source.
- Catatan operasional: restart manual rentan jika terminal ditutup; untuk deployment gunakan systemd/supervisor/Docker sesuai `12_DEPLOYMENT_READINESS.md` pada Stage 5B.3.19.
