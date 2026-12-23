# 01 — Audit Kondisi Awal & Baseline

## Lingkungan
- Root proyek: `/home/amputra/Downloads/Project Nutrivillage AI/NEW` — bukan repositori Git (`git_repo_present=False`); pembuktian perubahan memakai hash SHA256 per file.
- Waktu baseline: **2026-12-22T16:56:05**.
- Layanan saat baseline: backend `/health` **200**, `/ready` **200**, frontend `/login` **200**.

## Baseline database & dataset
- DB aktif: `/home/amputra/.nutrivillage/nv_demo.db`; SHA256 **`45e60c3ca33872adfc0edf90769c9e00ed820a4814857975eb5dbd13b415e3f3`**; ukuran 1552384 byte; 47 tabel; integrity `ok`; FK check 0 baris.
- Counts baseline: users 7, ingredients 146, recipes 177, prices 147, price_history 2, price_verifications 2, meal_plans 94, shopping_lists 5, recommendations 38, regions 1, schools 2.
- Dataset FINAL aggregate SHA256 **`6adc8730ac23b7922ab5583f5ad5e49ecaf385e1c3d3237fe39dc85425cefef7`** (16 file); Dataset UJI **`e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855`** (0 file).
- File dilindungi `meal-plan-results.tsx` SHA256 **`74d9156678c2393278a0e54132bd53ea86ea7ab142dd47859ffcfa659e0a90c1`**.

### Catatan perubahan pra-stage yang ditemukan
Dibanding baseline Stage 5B.3.22.1 (prices 145, price_history 0, 46 tabel), pada awal 5B.3.23 ditemukan pekerjaan lain yang sudah masuk lebih dulu:
- Tabel `scraped_prices` (105 baris, 2026-12-21) dan fitur verifikasi harga SISKAPERBAPO (`app/services/siskaperbapo.py`, `scraped_price_verification.py`, `scripts/migrate_scraped_prices_verification.py`, `tests/test_siskaperbapo.py`, UI `admin-scraped-prices.tsx`).
- 2 baris `prices` tambahan (id 146–147) hasil approve admin, `price_history` 2 baris, `price_verifications` 2 baris.
- Semua pekerjaan tersebut **dipertahankan dan diintegrasikan**, tidak ditimpa/dihapus. Baseline 5B.3.23 diambil dari kondisi aktual tersebut.

## Temuan kondisi awal terkait harga
1. Tabel `prices` sudah memiliki sebagian metadata Dataset V2 (`source_url`, `wilayah_administratif`, `data_status`, `price_basis`, `eligibility_harga`, `dataset_version`) tetapi belum memiliki `source_name`, `source_date`, `collected_at`, `original_price/unit`, `normalized_price/unit`, `location`, `verification_status`, `expires_at`, `import_key`, `is_active`.
2. Belum ada tabel/endpoint/data **harga makanan siap santap** (`market_*`); belum ada model, schema, router, UI, maupun data.
3. `prices` 147 baris: 72 `LEGACY` approved; 73 `FINAL_5B311` (13 reviewed `DEVELOPMENT_CALCULATION`, 9 verified `PRODUCTION_CALCULATION`, 51 unverified `DISPLAY_ONLY`).
4. `DELETE /admin/prices/{id}` sebelumnya **hard delete** baris `prices` — bertentangan dengan kebutuhan nonaktifkan & riwayat.
5. Halaman admin lama: `/admin/harga` berisi `AdminScrapedPrices` + `AdminMasterManager resource="prices"`; belum ada UI siap santap; form halaman harga belum menampilkan normalisasi/verifikasi/expiry.
6. Test DB guard (`tests/db_guard.py`, `tests/conftest.py`) membatasi create_all/drop_all hanya pada DB temp; tidak ada perubahan pada guard/conftest.
7. `src/components/meal-plan-results.tsx` dan file formula inti (`recommender.py`, `nutrition_core.py`, `recipe_quality.py`, `data_quality.py`) tidak boleh berubah; hash diverifikasi di laporan 14.
