# 01 — Baseline dan Audit Referensi

Tanggal capture: 2026-12-21T15:56:07 | Sumber: `logs/baseline_5b3221.json`, `logs/reference_audit_5b3221.json` | Status: **VERIFIED (read-only)**

## 1. Status Git dan perubahan pengguna
- Tidak ada direktori `.git` pada root, backend, maupun frontend (`git_repo_present=false`); `git status` tidak berlaku. Tidak ada commit, push, merge, atau deployment.
- Karena bukan repositori Git, diff perubahan pengguna tidak dapat dihitung. File pengguna yang dilindungi `src/components/meal-plan-results.tsx` tercatat dengan SHA256 `74d9156678c2393278a0e54132bd53ea86ea7ab142dd47859ffcfa659e0a90c1` dan tidak disentuh.
- Satu-satunya penulisan stage ini adalah penambahan berkas di folder dokumentasi baru `Dokument/IMPLEMENTATION_5B3221_POLICY_SURVEY_PROTOCOL/`. Folder/artefak stage lama tidak dihapus atau diubah.

## 2. Database aktif (read-only)
- Lokasi: `~/.nutrivillage/nv_demo.db`; ukuran 1540096 byte; SHA256 `2b80722000aed6750364ff8913dd4eef580f0d6130936185dc235764a1ca80fb`.
- 46 tabel; `integrity_check`: `ok`; `foreign_key_check`: 0 baris.
- Jumlah baris kunci: `users`=7, `ingredients`=146, `recipes`=177, `prices`=145, `price_history`=0, `meal_plans`=94, `shopping_lists`=5, `recommendations`=38, `regions`=1, `schools`=2, `sppg_officers`=1.
- `regions` hanya berisi 1 baris: `[[1, 'Kabupaten Madiun', 'Jawa Timur']]` (Kabupaten Madiun). Tidak ada tabel harga siap santap/warung; 46 tabel yang ada tidak diubah. Koneksi memakai mode read-only; tidak ada migration/DML.
- Stage ini tidak membuat tabel, schema, seed, reset, atau impor data.

## 3. Dataset dan layanan
- Dataset FINAL (16 file) aggregate SHA256 `6adc8730ac23b7922ab5583f5ad5e49ecaf385e1c3d3237fe39dc85425cefef7`; FINAL_UJI (13 file) aggregate SHA256 `ad2336ebf6bae1f3392319677ba515b5dc1bb1381bf3ba71a8541751e34d5c22`; tidak diubah.
- Backend live: `/health` 200, `/ready` 200; frontend `/login` 200. Tidak ada konfigurasi diubah.

## 4. Pengujian dan isolasi
- **Tidak ada tes yang dijalankan pada stage ini** karena tidak ada perubahan kode. Hasil baseline dan audit murni read-only.
- `tests/db_guard.py` dan `tests/conftest.py` tetap ada dan hash-nya dicatat di baseline (`309b6fe321ac1eb04034df898cfdd0c681e91bf1d96b0b314b7b34a12bed999e` dan `2d0c3a508ce8fe8579448db54af288df49da77855830cc82e6fd064c982c1206`), tetapi isolasi tidak diuji ulang. Sesuai instruksi, tidak ada tes berpotensi menulis ke DB aktif yang dijalankan.

## 5. Audit referensi Stage 5B.3.22
Sumber: `Dokument/IMPLEMENTATION_5B322_MARKET_PRICE_ARCHITECTURE/`. Hasil audit:
- 19 laporan ada dan 10 artefak ada (8 CSV, ERD `.mmd`, mockup `.html`), 2 log ada; klaim ringkasan 19 laporan + 10 artefak cocok.
- CSV dapat di-parse: data dictionary 70 baris; risk register 17; user_approval_decisions 8; source_discovery 8; menu_taxonomy 12; vendor_types 10; integration_impact_matrix 12; verification_state_transitions 11.
- Dokumen prioritas (00, 10, 11, 12, 13, 14, 16, 17, 18) ada dan terbaca. ERD memuat entitas `MARKET_VENDORS`, `MARKET_MENUS`, `MARKET_MENU_COMPONENTS`, `MARKET_PRICE_OBSERVATIONS`, `MARKET_PRICE_EVIDENCE`, `MARKET_PRICE_STATUS_HISTORY`; mockup memuat label `SIMULASI` dan `DISPLAY_ONLY`.

### Perbedaan yang perlu dicatat (bukan kerusakan)
1. **Kategori penjual**: 5B.3.22 memiliki 10 kategori vendor (warung, rumah makan, kantin, katering, dll). Brief 5B.3.22.1 menetapkan satu kategori `WARUNG_MAKAN`; taksonomi lama tetap menjadi referensi historis dan tidak diubah.
2. **Kategori menu**: 5B.3.22 memiliki 12 baris taksonomi (termasuk `SARAPAN`, `PAKET_SEBAGIAN`, `BUAH_SIAP_KONSUMSI`, `LAINNYA`, `UNKNOWN`). Stage ini memakai 9 kategori yang ditetapkan pengguna; `MAKANAN_LENGKAP` menggantikan paket lengkap dan `OTHER` menggantikan lainnya.
3. **Status verifikasi**: 5B.3.22 memakai pasangan `price_status` dan `verification_status`. Stage ini memakai satu field formulir `verification_status` dengan nilai tersimpan UNVERIFIED/REVIEWED/VERIFIED/REJECTED; `EXPIRED` adalah status efektif turunan dan `NOT_AVAILABLE` adalah status tampilan "Belum tersedia". Peta ini konsisten dengan invarian 5B.3.22.
4. **Field identitas vendor**: 5B.3.22 memuat field tambahan seperti `vendor_status` dan `kode_wilayah`. Brief stage ini memakai daftar identitas yang lebih ringkas; `source_reference` dan `wilayah_operasional` diisi/diturunkan sistem, bukan field tambahan formulir.
5. **Pemetaan resep dan UI**: 5B.3.22 menyiapkan `recipe_mapping_id`. Rekomendasi UI stage ini adalah halaman khusus harga warung sebagai MVP, sehingga pemetaan resep ditunda dan tidak diperlukan untuk pilot.
6. **Gerbang**: 5B.3.22 menyatakan arsitektur `CONDITIONALLY_READY`; gerbang pilot stage ini `NOT_READY` karena keputusan pengguna dan personel belum ditetapkan. Ini kelanjutan yang konsisten, bukan kontradiksi.
7. **Sumber publik 5B.3.22**: tidak ada data harga siap santap nyata di dalamnya; sumber publik hanya konteks harga bahan/statistik. Tidak ada angka dari sana yang dipakai sebagai data survei.

## 6. Kesimpulan audit
Referensi utama lengkap dan tidak ada baseline yang hilang. Perubahan lingkup berasal dari brief pengguna stage ini. Tidak ada kode, database, dataset, atau file pengguna yang diubah.
