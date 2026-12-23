# 08 — API Integration Report

- `/health` pada instance uji terpisah (port 8014, kode baru): 200 OK.
- `/api/v1/recipes` pada instance uji: **200 OK** setelah dua perbaikan integrasi: `cooking_time_min` final diisi default teknis 30 (bukan 0) dan `cooking_method` dipotong ke 100 karakter sesuai schema API. Endpoint mengembalikan daftar resep dari snapshot final aktif.
- Endpoint lain belum diuji menyeluruh karena autentikasi/httpx/testclient tidak tersedia; full API regression OPEN.
- Kontrak response belum diperluas untuk seluruh field status/eligibility final; `RecipeOut` masih memakai schema lama (extra field diabaikan). Perlu penambahan field status/eligibility/wilayah/alergen di schema/router.
- Importer admin/API lama tetap terpisah; importer final baru tersedia via CLI `scripts/import_final_dataset.py`, belum diekspos ke endpoint admin.
- Instance uvicorn lama di port 8000 tidak dihentikan/di-restart (aturan tidak menghentikan layanan sepihak); restart terkendali diperlukan agar kode baru aktif di layanan live.