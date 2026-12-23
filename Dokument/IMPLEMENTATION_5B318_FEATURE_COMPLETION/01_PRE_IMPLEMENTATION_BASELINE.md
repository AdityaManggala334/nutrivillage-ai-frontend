# 01 — Baseline

- Waktu: 2026-12-21T03:04:58; Git: bukan repositori Git, tanpa commit.
- Proses: backend uvicorn port 8000 PID 519607; frontend production server port 3000; DB SQLite `~/.nutrivillage/nv_demo.db`.
- DB sebelum stage: 1.540.096 byte, SHA256 `30b8fd0fe7ccf90a8d31d81e4ae3ae79fb9d5064d9a0768626b027ad3f7e0427`; users 8 (1 akun uji E2E id 8), profiles 6, family_members 10, history_entries 31, recommendations 31, meal_plans 94, shopping_lists 5, shopping_list_items 73, final ingredients 73, final recipes 120, legacy 73/57.
- Backup: `backups/nv_demo_pre_5b318.db` SHA256 `21a907eb6374cbe67c9b6fa9fd4fd5d7d2f720651882c6a6b752d4445b6ec9b8`; restore test `/tmp/opencode/nv_demo_restore_5b318.db` identik.
- Baseline dataset final `6adc8730ac23b7922ab5583f5ad5e49ecaf385e1c3d3237fe39dc85425cefef7`, UJI `ad2336ebf6bae1f3392319677ba515b5dc1bb1381bf3ba71a8541751e34d5c22`.
- Data uji Stage 5B.3.17: akun `E2E Stage 5317` id 8; relasi hanya profile/family/history/refresh token; tidak ada relasi ke user lain (diperiksa sebelum cleanup).