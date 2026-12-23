# 05 — Shopping List CRUD E2E

- `POST /shopping-list` recipe development 60 → **201** list id 6, 3 item.
- `POST /shopping-list/item` “Bahan Uji E2E” 2 kg Rp5.000 → **201**, item id 77, total Rp5.395,25.
- `PATCH /shopping-list` check item 77 → 200 checked true.
- `DELETE /shopping-list?item_id=77` → 200, item tidak ditemukan lagi; `GET /shopping-list` 200.
- List uji milik akun sementara dihapus saat cleanup; tidak memengaruhi shopping list user lain.
- Halaman `/shopping-list` browser 200 pada Stage 5B.3.17; CRUD via form browser belum dijalankan. Log `logs/api_crud_ai.json`.