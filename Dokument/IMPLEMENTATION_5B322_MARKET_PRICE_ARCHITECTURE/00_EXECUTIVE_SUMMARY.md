# 00 — Ringkasan Eksekutif Stage 5B.3.22 (Arsitektur Harga Makanan Siap Santap)

Tanggal: 21 Desember 2026 | Status akhir: **PASS_WITH_CAVEATS** | Kesiapan implementasi: **CONDITIONALLY_READY / BELUM SIAP IMPLEMENTASI PENUH**

## Tujuan yang dicapai
Stage ini menghasilkan rancangan arsitektur untuk mencatat, memverifikasi, dan menyajikan **harga makanan siap santap (ready-to-eat market price)** di wilayah operasional Madiun, tanpa mengubah kode produksi, database, dataset, atau mesin rekomendasi.
- **Pemisahan konsep**: biaya masak sendiri (komposisi resep × harga bahan, yang sudah ada) dibedakan tegas dari harga beli siap santap (observasi harga penjual). Harga siap santap berstatus `DISPLAY_ONLY` dan tidak pernah menjadi input SAW, biaya resep, gizi, anggaran, meal planner, atau ranking.
- **Model data konseptual** dirancang: penyedia (`market_vendors`), menu (`market_menus`, komponen paket opsional), observasi harga append-only (`market_price_observations`), bukti (`market_price_evidence`), riwayat status (`market_price_status_history`), dengan pemetaan resep opsional yang berbasis bukti.
- **Kebijakan status & verifikasi**: VERIFIED, REVIEWED, UNVERIFIED, REJECTED, EXPIRED; `NOT_AVAILABLE` adalah status tampilan (bukan baris harga). Disertai syarat transisi dan aturan audit.
- **Kebijakan wilayah**: `MADIUN = Kabupaten Madiun + Kota Madiun` untuk operasional, tetapi asal administratif tetap disimpan; data luar Madiun berlabel proxy dan tidak dicampur ke lokal.
- **Aturan porsi, pembandingan, dan agregasi**: rentang min–maks hanya untuk kelompok sebanding; tidak ada rata-rata/median pada rilis awal; NULL tidak pernah menjadi nol; harga kedaluwarsa tidak tampil sebagai harga terkini.
- **Desain API & UI** konseptual lengkap dengan pemisahan tampilan "Masak sendiri" vs "Belanja di warung", mockup berlabel SIMULASI, dan analisis dampak.
- **19 laporan + 10 artefak** (8 CSV, ERD Mermaid, mockup HTML SIMULASI).

## Temuan baseline
- Database aktif `~/.nutrivillage/nv_demo.db`: SHA256 `2b80722000aed6750364ff8913dd4eef580f0d6130936185dc235764a1ca80fb`, 46 tabel, integrity `ok`, FK check 0; **tidak diubah** pada stage ini.
- Tidak ada tabel penyedia/menu/harga siap santap di DB aktif; tabel `prices` yang ada terikat wajib ke `ingredients` (harga bahan), sehingga harga siap santap membutuhkan tabel baru pada tahap implementasi.
- Dataset FINAL (16 file) `6adc8730ac23b792…` dan FINAL_UJI (13 file) `ad2336ebf6bae1f3…` cocok referensi; tidak diubah.
- File pengguna `src/components/meal-plan-results.tsx` SHA256 `74d9156678c23932…` tetap; tidak disentuh.
- Backend live `/health` 200 & `/ready` 200; frontend `/login` 200. Tidak ada repo Git; tidak ada commit/push/deploy.

## Yang belum dapat dibuktikan / belum tersedia
- **Data harga siap santap nyata: NOT_AVAILABLE.** Tidak ada survei primer, daftar harga penyedia, atau bukti transaksi yang dikumpulkan pada stage ini. Tidak ada harga/nama warung/tanggal survei yang dikarang.
- Sumber publik yang ditemukan (AKSATA, SISKAPERBAPO, publikasi BPS) hanya untuk harga komoditas bahan pokok atau statistik agregat — bukan harga menu per penyedia. Statusnya dicatat di `05_SOURCE_DISCOVERY.md` dan `artifacts/source_discovery.csv`.
- Kebijakan penting masih **NEEDS_USER_APPROVAL**: masa berlaku harga (usulan 90 hari), pemisahan pencatat vs verifikator, retensi bukti & privasi, migration DB aditif, peran RBAC penulis, mean/median, penempatan UI, metode survei.

## Keputusan yang memerlukan persetujuan pengguna
Lihat `artifacts/user_approval_decisions.csv` (8 keputusan DEC-01 s.d. DEC-08). Utamanya: DEC-01 masa berlaku, DEC-02 kewenangan verifikasi, DEC-03 retensi bukti/privacy, DEC-04 migration, DEC-05 RBAC, DEC-06 mean/median, DEC-07 penempatan UI, DEC-08 metode survei.

## Gerbang kesiapan
Arsitektur **siap dijadikan dasar implementasi bertahap** (schema aditif, alur ingest/verifikasi, tampilan read-only) setelah keputusan DEC-01 s.d. DEC-05 disetujui. Arsitektur **belum siap untuk implementasi penuh/rilis publik** karena data primer belum ada dan kebijakan kunci masih terbuka.

## Risiko utama
Data tidak representatif, perbedaan porsi, nama menu ambigu, harga tidak mutakhir, sumber tak terverifikasi, kontaminasi proxy ke lokal, presisi semu rata-rata, duplikasi, kebocoran data pribadi dari foto/struk, dan salah pemakaian harga siap santap oleh SAW/biaya resep (dimigasi lewat pemisahan arsitektur dan status DISPLAY_ONLY).

## Rekomendasi tahap berikutnya (5B.3.23 tidak dimulai)
1) Minta persetujuan keputusan DEC-01 s.d. DEC-05. 2) Jalankan pilot survei primer terbatas di Kabupaten Madiun dan Kota Madiun dengan formulir baku dan bukti terverifikasi. 3) Implementasikan schema aditif + ingest admin + tampilan read-only berlabel, tanpa menyentuh SAW/biaya resep. 4) Evaluasi kualitas data pilot sebelum membuka tampilan publik.
