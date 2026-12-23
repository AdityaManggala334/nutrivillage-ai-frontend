# 07 — Hasil Pengujian

## Backend

Perintah:

```bash
cd NEW/nutrivillage-ai-backend-main
.venv/bin/python -m pytest -q
```

Hasil: **651 passed, 1 failed, 5 warnings** dalam 166,29 detik.

### Kegagalan yang diketahui (bukan regresi kode rilis)

- Test: `tests/test_p5b321_quality_api.py::test_kualitas_bahan_60_memuat_status_dari_backend`
- Penyebab: test menyalin database aktif (`~/.nutrivillage/nv_demo.db`) ke direktori temp lalu mengasumsikan bahan 75 belum punya harga approved (`assert by_id[75]["price"] is None`). Kondisi database aktif saat ini sudah diubah oleh mode demo Stage 5B.3.24 (`DEMO_FORCE_VERIFY_5B324`): bahan 75 memiliki harga approved ID 74 sebesar Rp10.000/kg, sehingga test data-drift ini gagal.
- Kode produksi tidak diubah untuk memaksa test lulus; test tidak dihapus/diubah.
- Seluruh test proteksi SAW/GGL/regresi lain lulus (652 test dijalankan, 1 di antaranya gagal karena data di atas).

## Frontend

```bash
cd NEW/nutrivillage-ai-frontend-main/web-next
npm run typecheck   # lulus (exit 0)
npm run lint        # 0 error, 14 warning lama (no-img-element, dsb.)
npm run build       # lulus production build
```

## Database

- Database aktif: `PRAGMA integrity_check = ok`; `PRAGMA foreign_key_check` = 0 pelanggaran.
- Database sanitized: `PRAGMA integrity_check = ok`; `PRAGMA foreign_key_check` = 0 pelanggaran.
- Koneksi SQLAlchemy ke database sanitized berhasil dan query data utama mengembalikan nilai yang diharapkan.

## Cakupan regresi

- Test SAW & bobot profil (`test_saw_protection.py`) lulus.
- Test GGL/alokasi makan dan formula terkait lulus sebagai bagian dari suite backend.
- Tidak ada perubahan formula SAW, GGL, biaya resep, atau dataset nutrisi dalam rilis ini; perubahan kode terbaru hanya mengikuti kode pengembangan Stage 5B.3.23/24 yang sudah ada.
- Test dijalankan dengan database test SQLite temp yang dijaga `tests/db_guard.py`; database aktif tidak diubah oleh test.
