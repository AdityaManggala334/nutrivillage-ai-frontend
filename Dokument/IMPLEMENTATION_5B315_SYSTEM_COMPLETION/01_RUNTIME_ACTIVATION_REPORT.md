# 01 — Runtime Activation Report

- Proses live ditemukan: uvicorn `app.main:app` port 8000, cwd `/home/amputra/Downloads/Project Nutrivillage AI/NEW/nutrivillage-ai-backend-main`, PID awal 232340; frontend Next dev PID 232449/232492 port 3000.
- Database aktual dari `.env`: SQLite `sqlite:////home/amputra/.nutrivillage/nv_demo.db`; backup baru `backups/nv_demo_pre_5b315.db` (1540096 byte, SHA256 `47dc531c696a53c134219f20ce5bd2de6b709f63fdf4ef75213479bbaef6bb13`), restore test ke `/tmp/opencode/nv_demo_restore_5b315.db` identik.
- Restart terkendali: SIGTERM PID lama, start uvicorn baru dengan `.env`/DB yang sama; PID baru 480558 (setelah restart kedua untuk memuat perubahan API).
- Verifikasi pasca-restart: `GET /health` 200 status ok service NutriVillage AI API; `GET /api/v1/recipes` 200 120 resep final; log startup tanpa error.
- Live API kini aktif dengan kode terbaru; frontend Next dev mengambil kode terbaru via hot reload.
- Tidak ada reset, seed, migration ulang, atau deploy production.