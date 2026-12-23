# 11 — Hasil Tes Backend

## Ringkasan
- **Suite penuh:** `644 passed, 5 warnings in 30.84s` (644 uji; 0 gagal; 5 warning deprecation Starlette, bukan kegagalan).
- **Uji baru Stage 5B.3.23:** 8 passed (2.20s); log `logs/tests_backend_new_5b323.log`.
- **Regresi terarah:** 52 passed; log `logs/tests_backend_regression_5b323.log`.
- Semua uji yang menyentuh DB memakai DB temp/isolasi melalui `tests/conftest.py` + `tests/db_guard.py`; tidak ada pytest yang menulis ke DB aktif (uji kualitas lama menyalin DB aktif ke temp secara read-only).

## 8 uji baru (`tests/test_5b323_price_admin.py`)
1. Normalisasi Decimal satuan & tanpa asumsi densitas (400 gr/dos → 100000/kg; 1 liter tetap liter; buah/ikat NULL; package_size 0 tidak dibagi; tanpa konversi ganda; harga ≤0 ditolak).
2. Normalisasi siap santap hanya per penyajian; `gram`/`100g`/desimal/0 ditolak.
3. Migrasi additive idempoten pada schema lama: dry-run tidak mengubah schema; apply menambah kolom/tabel; data lama utuh; backfill status/normalisasi/expiry 90 hari; apply kedua tidak menambah apa pun.
4. Impor idempoten kedua jenis harga; duplikat dalam batch & ulangan dilewati; vendor non-WARUNG_MAKAN ditolak; semua baris baru UNVERIFIED; expiry 90 hari.
5. API admin CRUD + RBAC + histori + soft delete: 401 tanpa token, 403 user & petugas SPPG; vendor/menu/observasi; kategori 9; validasi per 100 g ditolak; edit status/harga menambah histori; DELETE observasi → REJECTED baris tetap; harga paket dinormalisasi, edit form tidak konversi ganda, satuan ikat tidak dapat di-approve, default verifikasi REVIEWED, DELETE prices soft.
6. Expiry: source_date >90 hari → `effective_status=EXPIRED`, baris tetap; admin dapat menetapkan status EXPIRED dengan histori.
7. Pemisahan domain & perhitungan: menambah observasi siap santap dan harga bahan pending tidak mengubah snapshot biaya/gizi/harga/bobot SAW; tidak menulis baris `prices`.
8. Verifikasi scraped paket `400 gr/dos` → `price=110000/kg`, `normalized_unit=kg`, status `REVIEWED`, `used_for_engine=true`.

## Cakupan regresi
- `test_siskaperbapo.py` (scraper & verifikasi existing), `test_saw_protection.py`, `test_petugas_lapangan.py`, `test_input_admin_tahan_banting.py`, `test_p5b321_isolation.py` lulus.
- Full suite juga mencakup `test_recommender`, `test_planning`, `test_p5b321_quality_api` (uji salinan DB aktif) dan seluruh uji stage sebelumnya: 644 passed.
