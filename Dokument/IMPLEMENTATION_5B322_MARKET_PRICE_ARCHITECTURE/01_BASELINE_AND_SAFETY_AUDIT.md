# 01 — Baseline & Audit Keamanan

Tanggal: 21 Desember 2026 | Status: **VERIFIED** | Sumber data: `logs/baseline_5b322.json` (capture read-only 15:42:29)

## 1. Struktur repository & Git
- Direktori kerja: `Project Nutrivillage AI/NEW`; backend `nutrivillage-ai-backend-main`, frontend `nutrivillage-ai-frontend-main/web-next`.
- Tidak ada direktori `.git` (root/backend/frontend): `git_dirs=0`. Tidak ada branch, commit, push, merge, atau deploy yang mungkin/dilakukan.
- Perubahan stage ini hanya penambahan berkas dokumentasi di `Dokument/IMPLEMENTATION_5B322_MARKET_PRICE_ARCHITECTURE/` (laporan, CSV, ERD, mockup, log). Tidak ada berkas kode/dataset/DB yang ditulis.

## 2. Database aktif (read-only)
- Lokasi: `~/.nutrivillage/nv_demo.db`; SHA256 `2b80722000aed6750364ff8913dd4eef580f0d6130936185dc235764a1ca80fb`; ukuran 1540096 byte.
- 46 tabel; `pragma integrity_check` = `ok`; `pragma foreign_key_check` = 0 baris.
- Koneksi dibuka dengan `file:...?mode=ro` (read-only URI). Tidak ada migration, INSERT, UPDATE, DELETE, DROP, TRUNCATE, seed, atau reset.
- Counts kunci: `users`=7, `ingredients`=146, `recipes`=177, `prices`=145, `price_history`=0, `final_ingredient_attributes`=73, `nutrition_attribute_status`=1314, `allergen_final_evidence`=79, `seasonal_evidence`=74, `local_production_records`=10, `meal_plans`=94, `shopping_lists`=5, `recommendations`=38.
- Tidak ada tabel penyedia/menu/observasi harga siap santap. Tabel `prices` ber-FK wajib `ingredient_id NOT NULL` → hanya harga bahan; tidak boleh dipakai untuk harga siap santap tanpa desain baru.
- Konfigurasi koneksi tidak ditampilkan di laporan; tidak ada secret yang dicetak.

## 3. Dataset
- FINAL: 16 file, aggregate SHA256 `6adc8730ac23b7922ab5583f5ad5e49ecaf385e1c3d3237fe39dc85425cefef7` = referensi.
- FINAL_UJI: 13 file, aggregate SHA256 `ad2336ebf6bae1f3392319677ba515b5dc1bb1381bf3ba71a8541751e34d5c22` = referensi.
- Pemindaian kata kunci `warung|kantin|siap saji|siap santap|ready-to-eat|harga jual|warteg` pada kedua dataset: **tidak ada kecocokan** → tidak ada data harga siap santap dalam dataset.
- Dataset tidak diubah.

## 4. Layanan berjalan
- Backend live port 8000 (PID 933242): `/health` 200, `/ready` 200.
- Frontend live port 3000 (PID 510573): `/login` 200.
- Tidak ada restart, konfigurasi environment yang diubah, atau proses yang dihentikan pada stage ini.

## 5. Hasil Stage 5B.3.21 & perlindungan perubahan pengguna
- Stage 5B.3.21 selesai `PASS_WITH_CAVEATS`: 19 laporan, backend 628 passed, frontend typecheck/lint/build exit 0, DB aktif tidak berubah, UI kualitas data 5 domain aktif.
- File pengguna dilindungi `src/components/meal-plan-results.tsx`: SHA256 `74d9156678c2393278a0e54132bd53ea86ea7ab142dd47859ffcfa659e0a90c1` = referensi (`74d91566…`). Hanya dibaca bila diperlukan; tidak ditulis/dikembalikan.
- Perubahan 5B.3.21 yang ada (kode kualitas data, guard tes, route shopping list) tidak diubah pada stage ini.

## 6. Audit isolasi pytest & keputusan menjalankan tes
- `tests/db_guard.py` (SHA256 `309b6fe3…`) dan `tests/conftest.py` (SHA256 `2d0c3a50…`) terverifikasi ada: guard menolak `create_all/drop_all` pada URL non-test dan DB aktif; conftest memakai SQLite temp.
- **Tidak ada tes yang dijalankan pada stage ini.** Stage ini hanya riset & desain dokumentasi; tidak ada perubahan kode yang memerlukan tes. Dengan demikian tidak ada risiko tes menyentuh DB aktif.
- Jika implementasi berikutnya memerlukan tes, gunakan DB sementara terisolasi dan pastikan guard aktif sebelum eksekusi.

## 7. Kepatuhan batasan
| Larangan | Status | Bukti |
|---|---|---|
| Ubah mesin SAW/formula/gizi/biaya | Tidak dilakukan | Tidak ada berkas backend/frontend diubah; baseline hash |
| Migration/schema change | Tidak dilakukan | DB tetap 46 tabel, hash sama |
| INSERT/UPDATE/DELETE/TRUNCATE | Tidak dilakukan | Koneksi read-only; tidak ada skrip DB |
| Impor data harga baru | Tidak dilakukan | Tidak ada data harga baru; sumber ditandai NOT_AVAILABLE |
| Ubah dataset FINAL/UJI/importer | Tidak dilakukan | Hash agregat cocok referensi |
| Ubah kode backend/frontend | Tidak dilakukan | Hanya berkas di folder dokumentasi baru |
| Commit/push/deploy | Tidak dilakukan | Tidak ada Git; tanpa deploy |
| Timpa file pengguna | Tidak dilakukan | Hash `meal-plan-results.tsx` tetap |
| Hapus file/artefak lama | Tidak dilakukan | Folder tahap lama utuh |
