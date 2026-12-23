# 09 — Shopping List Browser E2E

Status: **VERIFIED** (setelah perbaikan route 404)

## Temuan & perbaikan
- Awalnya tombol "Tambah" bahan manual memanggil `POST /api/shopping-list/item` yang belum ada di frontend Next.js → HTTP 404.
- Perbaikan aditif: route `src/app/api/shopping-list/item/route.ts`, helper `backendAddManualShoppingItem` (`backend-api.ts`) dan `addManualShoppingItemDb` (`planning.ts`) dengan validasi zod (nama ≥2, jumlah >0, harga ≥0, satuan). Tidak mengubah perilaku lain.

## Skenario & hasil (DB isolasi)
- Tambah manual "Bahan Uji E2E 5321" 2 kg Rp5.000 → tampil dan total "Rp 5.000" benar (sebelumnya assertion keliru mengharap 10.000).
- Centang bahan → status tercentang tersimpan setelah reload.
- Simpan catatan "Catatan E2E 5321" → tampil "Tersimpan" dan bertahan setelah reload.
- Hapus bahan → item hilang setelah reload; catatan tetap.
- Callback toast "… ditambahkan ke daftar belanja." tampil.
- Bukti: `logs/browser_user_e2e.json` (`shopping_list_create_edit`, `shopping_list_delete`), `artifacts/desktop_shopping_list_e2e.png`.

## Catatan
- Catatan kosong (`items=[]`) menampilkan empty state "Daftar belanja masih kosong". Perubahan hanya pada DB isolasi.
