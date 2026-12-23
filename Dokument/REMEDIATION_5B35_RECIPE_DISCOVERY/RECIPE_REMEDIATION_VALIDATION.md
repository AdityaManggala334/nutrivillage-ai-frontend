# Validasi Remediasi Resep — Stage 5B.3.5

Tanggal: 2026-12-19T17:53:50  
Folder output: `Dokument/REMEDIATION_5B35_RECIPE_DISCOVERY/`

## 1. Baseline dan Struktur Aktual

- Dataset: `DatasetV2/NutriVillage_AI_Dataset_FINAL_UJI/04_resep_bahan.csv` (625 baris, 12 kolom) — dataset aktual hanya memiliki satu file gabungan; snapshot byte-identik `RECIPE_DATASET_SNAPSHOT.csv`.
- Baseline: 120 `id_resep` unik, 120 `id_hidangan` unik, 625 komponen, 45 `id_bahan` unik, 585 g, 40 ml, 112 D/8 C.
- Struktur output `04_resep_bahan_remediated.csv`: field sama = True; jumlah baris 625 = True; urutan ID/pasangan sama = True/True; FK bahan valid = True; pasangan duplikat = 0.
- Jumlah `id_resep` unik = 120; `id_hidangan` unik = 120; `id_bahan` unik = 45; jumlah kuantitas tidak positif = 0; konversi ml ke gram/berat tanpa dasar = 0.

## 2. Validasi Pencarian dan Match

- Menu yang dilakukan pencarian: 120/120 (status pencarian `ya`); seluruh 120 memiliki baris di `RECIPE_SOURCE_DISCOVERY.csv`.
- Distribusi status penemuan: {'ALTERNATIVE_SOURCE': 19, 'PARTIAL_MATCH': 13, 'MATCHED': 88}.
- Distribusi match category: {'PARTIAL_MATCH': 28, 'STRONG_MATCH': 30, 'EXACT_MATCH': 62}.
- Sumber unik yang tercatat di bibliografi: 119; sumber yang isinya diperiksa untuk remediasi: 7 (6 halaman difetch + 1 snippet).
- Menu dengan sumber sekunder yang diperiksa dan diterapkan sebagian/penuh: 7 (daftar di `RECIPE_REMEDIATION_CHANGELOG.csv`).

## 3. Validasi Perubahan dan Sumber

- Jumlah perubahan kolom pada data komponen: 135 baris changelog; komponen kuantitas berubah: 9; metode berubah: 38.
- Semua perubahan memiliki `sumber_url`, `sumber_title`, alasan, dan status verifikasi di `RECIPE_REMEDIATION_CHANGELOG.csv`; tidak ada perubahan tanpa sumber.
- Nilai yield/berat hasil masak/berat per porsi tidak dikarang; semua yang tidak ditemukan tetap `unknown` di `RECIPE_YIELD_PORTION_DISCOVERY.csv`.
- Nilai gizi tidak dihitung ulang/diubah; BDD tidak diubah; formula biaya/SAW/Andil/GGL tidak disentuh; 40 komponen ml tetap tanpa konversi density.
- ID bahan ambigu dan Nanas BP0045/BP0070 tidak diubah/digabung; status bahan dan status resep dipisah di `RECIPE_QUARANTINE_REASSESSMENT.csv`.
- Klasifikasi resep baru: {'D_karantina': 109, 'C_draft_rekonstruksi': 8, 'B_siap_dengan_catatan': 3} (lama 5B.3.4: {'D_karantina': 112, 'C_draft_rekonstruksi': 8}).

## 4. Integritas

- SHA256 `04_resep_bahan.csv` sebelum = sesudah = `978b9b78d3cfa533f3a85fdd20614d90622abe93f5dc66a5a09674e6b879fcdb` (after `978b9b78d3cfa533f3a85fdd20614d90622abe93f5dc66a5a09674e6b879fcdb`).
- Hash seluruh file `DatasetV2/`, `Dataset/`, output Stage 5B.3.2/5B.3.3/5B.3.4, dan database development identik sebelum/sesudah: **True**.
- Database development `~/.nutrivillage/nv_demo.db` SHA256 = `de3147587c61250a1160780e903286f3a93d2d0a36c3a024e56b93e24b87447f`; tidak berubah.
- Tidak ada perubahan pada file sumber, importer, schema/model, API, engine, recommender, frontend, dependensi, atau konfigurasi; semua output hanya di folder `/home/amputra/Downloads/Project Nutrivillage AI/NEW/Dokument/REMEDIATION_5B35_RECIPE_DISCOVERY`.

## 5. Keterbatasan

- Sebagian besar sumber yang ditemukan adalah situs kuliner/media sekunder (prioritas 3), bukan sumber pemerintah/ilmiah primer; status tetap `REVIEWED_HALAMAN`/`REVIEWED_SNIPPET`/`UNVERIFIED`, bukan `VERIFIED`.
- Untuk menu tanpa sumber atau dengan kecocokan lemah, data lama dipertahankan dan dimasukkan ke `RECIPE_SOURCE_GAP_REGISTER.csv`.
- Tidak ada pengukuran yield memasak, berat porsi, density, atau retensi minyak baru yang dapat diverifikasi; tetap `unknown`.
- Tidak ada penambahan/penghapusan baris komponen; bahan sumber yang tidak ada di 27/45 bahan terpakai dicatat sebagai gap, tidak ditambahkan tanpa persetujuan.
