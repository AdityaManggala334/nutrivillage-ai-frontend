# 09 — History and Shopping List E2E

- `/history` authenticated: 200, halaman dimuat; setelah rekomendasi API, `GET /api/v1/history` 200 dengan **1 entri** untuk akun uji → histori rekomendasi tersimpan dan dapat dibaca.
- `/shopping-list` authenticated: 200; `GET /api/v1/shopping-list` 200 dengan struktur `id/title/note/total_estimated_cost/generated_at/items`.
- Data akun uji tidak tercampur dengan akun legacy: akun uji baru, ID baru, tidak mengubah baris user lain; endpoint menggunakan user token.
- CRUD shopping list via UI (tambah/ubah/hapus item) dan pembuatan meal plan terkait belum diuji browser; API GET berhasil, backend 606 test mencakup shopping list/meal plan.
- Screenshot `artifacts/desktop_history.png`, `artifacts/desktop_shopping_list.png`, `artifacts/desktop_favorites.png`.