# 01 — Pre-E2E Baseline

- Waktu: 2026-12-21T02:58:38. Git: bukan repositori Git; tidak ada commit.
- Backend live: uvicorn port 8000 PID 519607; frontend production server port 3000 next-server; database SQLite `~/.nutrivillage/nv_demo.db`.
- DB sebelum E2E: 1.540.096 byte, SHA256 `0b5097c8a06d89f0f3a48f92d38e95703a6318e32953ad2e9e45febf3dbdc9cc`; counts ingredients 146, recipes 177 (73/57 legacy + 73/120 final), users 7, profiles 5, family_members 9, recommendations 30, history_entries 30, shopping_lists 5, shopping_list_items 73.
- Akun dev tersedia: user keluarga, admin, petugas SPPG, dan beberapa akun user lain; kredensial tidak dicatat di laporan. Akun uji sementara baru dibuat via API untuk E2E.
- Backup: `backups/nv_demo_pre_5b317.db`, SHA256 `33e0ed7599dad4fe01137431d2eb39f4496727134826348ada842e0aea220cb9`, 1.540.096 byte; restore test `/tmp/opencode/nv_demo_restore_5b317.db` identik.
- Dataset final aggregate `6adc8730ac23b7922ab5583f5ad5e49ecaf385e1c3d3237fe39dc85425cefef7`; UJI `ad2336ebf6bae1f3392319677ba515b5dc1bb1381bf3ba71a8541751e34d5c22`; test suite backend tersedia di `.venv` (pytest/httpx); production build frontend Stage 5B.3.16 tersedia.