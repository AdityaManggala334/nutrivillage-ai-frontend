# 13 — Test Data Cleanup Report

- Backup pre-cleanup: `backups/nv_demo_pre_5b318.db` SHA256 `21a907eb6374cbe67c9b6fa9fd4fd5d7d2f720651882c6a6b752d4445b6ec9b8`; restore test identik.
- Akun uji Stage 5B.3.17: id 8, `E2E Stage 5317`, email e2e5b317-99998@example.com, role user; relasi diverifikasi: profile 1, family member 1, history 3 (setelah E2E), refresh token 8, shopping list 1 (items dari E2E Stage 5B.3.18), recommendation 0, meal plan 0, favorite 0; tidak ada relasi ke user 1–7.
- Cleanup dalam transaksi: hapus shopping_list_items/list, meal_plans, history_entries, refresh_tokens, family_members, profiles, user id 8. Setelah: users 7, profiles 5, family_members 9, history_entries 30, meal_plans 94, shopping_lists 5, shopping_list_items 73, user E2E 0; recommendations 33 (data runtime/lain, tidak terkait akun uji dan tidak dihapus).
- Hasil disimpan `logs/cleanup_temp_data.json`; DB SHA256 `9b1f65d4e15de6bcc86e8c4ffbc55abb95807323035eab447e9d060b1c73ed7f`.
- Tidak ada akun pengguna lama, histori lama, atau data legacy yang dihapus.