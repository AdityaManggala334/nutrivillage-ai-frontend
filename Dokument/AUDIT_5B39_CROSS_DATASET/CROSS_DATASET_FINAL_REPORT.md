# Laporan Akhir Stage 5B.3.9 — Cross-Dataset Consistency & Integrity Audit

Tanggal audit: 2026-12-20T19:46:22  
Folder output: `Dokument/AUDIT_5B39_CROSS_DATASET/`  
Sifat: **READ-ONLY AUDIT — tidak ada perubahan dataset, companion, database, schema, ORM, migration, importer, backend, API, frontend, recommender, atau formula.**

## Status

**Status kelulusan tahap: LULUS DENGAN CATATAN.**

Audit selesai, seluruh file utama dan hasil remediasi sebelumnya terinventarisasi, seluruh relasi ID diperiksa, seluruh 73 bahan diaudit, dan integritas file input serta database selama audit terjaga. **Namun dataset belum konsisten penuh dan belum siap diintegrasikan**: terdapat **33 anomali** (3 P0, 17 P1, 9 P2, 4 P3) dan **31 risiko perhitungan** (3 P0, 22 P1, 6 P2, 0 P3).

## Ringkasan eksekutif

1. **Apakah semua dataset konsisten?** **Tidak.** Relasi ID utama (master–gizi–resep–harga) valid, tetapi ditemukan konflik alergen kritis, satuan kosong, genap 10 observasi lokal tanpa FK, perbedaan identitas/kondisi antarkompanion, status kualitas yang tidak seragam, tag alergen/lokal historis yang bertentangan, file estimasi uji yang stale, snapshot S32 yang tidak byte-identik, dan drift database development sebelum audit.
2. **Jumlah anomali:** **33** — **P0 3; P1 17; P2 9; P3 4.** Rincian per domain: ALERGEN=5, COVERAGE=1, ESTIMASI=1, HARGA=2, IDENTITAS=5, INTEGRITAS=2, LOKAL=5, METADATA=2, NUTRISI=5, RESEP=2, SATUAN=2, SATUAN_BDD=1.
3. **Risiko terbesar sebelum integrasi:** (a) **alergen**: baris ganda BP0030/BP0044 dan baris hilang BP0009/BP0010 di `07_alergen_bahan.csv` dapat menyebabkan komponen alergen hilang atau dianggap tidak ada; tag alergi `09_nilai_gizi_hidangan_historis_uji.csv` salah pada 59/120 menu (4 menu "Tidak Ada" padahal berisi alergen turunan); (b) **satuan/BDD/yield**: BP0033 tanpa `satuan_dasar`, 40 baris ml tanpa densitas/berat, 585 baris g berat kotor=bersih tanpa dasar BDD, dan 625 baris tanpa yield/berat matang; (c) **biaya/lokal**: 51/73 harga UNVERIFIED tetap numerik dan wilayah proxy/Kota tercampur; 10 observasi lokal tanpa FK; (d) **status remediasi**: 9 kuantitas/7 resep S35 masih NEEDS_HUMAN_REVIEW.
4. **Apakah ada konflik antarhasil remediasi?** **Ya.** Lihat bagian 5: 15 kondisi bahan berbeda antara master asli dan S32 remediated (S37/S38 memakai master asli), nama BP0070 berbeda (S32 "Nanas, segar" vs lainnya "Nanas"), S33 3 verified vs master 73 unverified, S35 companion masih memuat 9 perubahan yang ditandai NEEDS_HUMAN_REVIEW oleh S351, laporan S35 menyebut 1 snippet sedangkan S351 menyatakan 7/7 halaman penuh, snapshot S32 tidak byte-identik, dan 09 historis tidak diselaraskan dengan S37/S38.
5. **Tahap selanjutnya yang paling tepat:** **Stage 5B.3.10 — Pre-Integration Remediation Gate & Human Review** (atau nama setara): selesaikan P0/P1 dan putuskan identitas/master kanonik sebelum integrasi. **Jangan mulai 5B.3.10 secara otomatis; jangan integrasikan companion ke dataset utama/database tanpa persetujuan eksplisit.**

## 1. Ruang lingkup, file, dan baseline

- Dataset utama: `DatasetV2/NutriVillage_AI_Dataset_FINAL_UJI/` — 13 file CSV, termasuk 6 file inti: `02_master_bahan_pangan.csv`, `03_komposisi_gizi.csv`, `04_resep_bahan.csv`, `05_harga_bahan.csv`, `06_ketersediaan_bahan_lokal.csv`, `07_alergen_bahan.csv`.
- Hasil sebelumnya yang diperiksa: AUDIT_5B31, S32, S33, S34, S35, R351 (`REVIEW_5B351_RECIPE_VERIFICATION`), S36, S37, S38. Nama folder aktual telah diverifikasi; tidak ada folder `REMEDIATION_5B35_RECIPE_SOURCE_VERIFICATION` — folder aktual adalah `REVIEW_5B351_RECIPE_VERIFICATION`.
- Inventarisasi: **131 file** dicatat dalam `CROSS_DATASET_FILE_INVENTORY.csv` (13 dataset utama, 7 companion, 8 snapshot, sisanya output audit/laporan/sumber pendukung).
- Baseline integritas: **648 file** dipantau (Dataset, DatasetV2, seluruh folder Dokument sebelum AUDIT_5B39, source code backend/frontend non-dependency, DB). Hash sebelum = sesudah: **True**; file berubah: 0.
- Git: root, backend, dan frontend **bukan repositori Git**. Branch/commit: **N/A**. Status integritas memakai SHA256 manifest, bukan Git.
- DB development: pada awal audit sudah berukuran **700416 byte** dengan SHA256 `7aac9943638ef3d14f4b5913cc5b14930203e7928b0e02a4e5b892dc0aede622` dan mtime `2026-12-20T15:19:32.351574`. Hash ini **berbeda** dari hash yang tercatat di laporan Stage 5B.3.5.1–5B.3.8 (`de3147587c61250a1160780e903286f3a93d2d0a36c3a024e56b93e24b87447f`, 675.840 byte). Selama audit DB tidak berubah: **True**. Perubahan terjadi sebelum audit dan dicatat sebagai ANO-033; penyebab tidak dapat dipastikan dari audit ini.
- Tidak ada penulisan ke dataset asli, companion, database, schema/ORM/migration/importer, backend, API, frontend, recommender, atau formula.

## 2. Hasil domain utama

### 2.1. ID dan integritas relasi

- `02_master_bahan_pangan.csv`: **73 baris = 73 ID unik** BP0001–BP0073; 0 duplikat ID; `nama_bahan` "Nanas" muncul 2x pada BP0045/BP0070 (ID berbeda, duplikasi identitas belum diputuskan).
- `01_master_hidangan.csv`: **120 baris = 120 ID unik**; prefiks K=12, H=38, S=30, N=20, B=15, M=5.
- `03_komposisi_gizi.csv`: **73 baris = 73 id_bahan unik**; 73/73 master tercakup; 0 orphan; 0 ID gizi hilang.
- `04_resep_bahan.csv`: **625 baris**, **625 pasangan unik** `id_resep+id_bahan`; 120 `id_resep`, 120 `id_hidangan`, 45 `id_bahan`; 0 orphan bahan/hidangan; 120/120 menu memiliki komponen; `id_resep = "R_" + id_hidangan` valid untuk 625/625 baris. **28/73 bahan master tidak dipakai** di resep.
- `05_harga_bahan.csv`: **73 baris = 73 id_bahan unik**, 73/73 master tercakup, 0 orphan.
- `06_ketersediaan_bahan_lokal.csv`: **10 baris = 10 id_observasi unik**, tetapi **10/10 `id_bahan` kosong** (0 referensi ke master); LOC010 `nilai` kosong/status `missing`.
- `07_alergen_bahan.csv`: **73 baris = 73 id_alergen unik**, tetapi hanya **71 id_bahan unik**; **BP0009 dan BP0010 tidak memiliki baris**; **BP0030 dan BP0044 masing-masing 2 baris** (bukan duplikasi identik; dua komponen alergen berbeda).
- `08_referensi_sumber_data.csv`: 13 sumber unik. `09`, `10`, `11` masing-masing 120 baris dan 120/120 FK ke master hidangan valid; `12` matriks 9 komponen; `DAFTAR_DATA_BELUM_TERSEDIA.csv` 746 baris, 196 nilai `id_entitas` unik (193 ID valid + 3 placeholder non-ID).
- Semua FK utama pada 03/04/05/09/10/11 valid. Satu-satunya FK bahan yang kosong adalah 06 (10 baris); coverage alergen 71/73. Rincian: `CROSS_DATASET_ID_INTEGRITY.csv` dan `CROSS_DATASET_FOREIGN_KEY_AUDIT.csv`.

### 2.2. Identitas bahan

- **11 ID ambigu** di master: BP0030 Kecap; BP0034 Balungan sapi; BP0037 Jagung muda; BP0040 Kelapa parut; BP0042 Kikil sapi; BP0046 Pisang kluthuk; BP0050 Asam jawa; BP0052 Cabai; BP0059 Jinten; BP0062 Merica; BP0066 Beras untuk kuah menir. S32 belum memutuskan; S34 menandai 18 baris resep P0 untuk ID ambigu; S37 menandai 7 ID `IDENTITY_UNRESOLVED` (BP0002, BP0012, BP0035, BP0037, BP0052, BP0058, BP0066).
- **Duplikasi Nanas BP0045/BP0070** belum diputuskan: BP0045 dipakai 13 baris resep, BP0070 0 baris; 18 kolom nutrien identik; harga keduanya Rp16.000/kg UNVERIFIED; nama S32 BP0070 "Nanas, segar" berbeda dari lainnya "Nanas".
- **15 ID kondisi berbeda** antara master asli (`belum_diketahui`) dan S32 remediated (kandidat `segar/mentah/diolah`, tetap unverified): BP0003, BP0005, BP0028, BP0029, BP0031, BP0036, BP0038, BP0039, BP0047, BP0049, BP0053, BP0058, BP0060, BP0063, BP0072. S33 mengikuti pasangan S32; S37/S38 memakai master asli.
- Semua **73 `nama_latin` kosong** di master asli; S32 hanya mengisi 38 kandidat belum terverifikasi; 35 tetap kosong.
- Rincian per ID: `CROSS_DATASET_INGREDIENT_IDENTITY_AUDIT.csv` (73 baris).

### 2.3. Satuan, kondisi, BDD, berat, hasil masak

- **BP0033 Minyak kelapa sawit: `satuan_dasar` kosong** di master, tetapi 77/625 baris resep memakai g, harga S36 Rp20.550/kg, gizi per 100 g. S34: 77 baris `g_dengan_satuan_master_kosong` prioritas P1. Ini adalah basis satuan tidak jelas paling material.
- **40/625 baris resep ber-satuan ml**: BP0073 Air 34 baris, BP0032 Santan dengan air 6 baris; `berat_kotor_g` dan `berat_bersih_g` kosong 40/40; densitas tidak tersedia; gizi keduanya per 100 ml; harga per liter. Tidak boleh 1 ml = 1 g.
- **585/625 baris g**: `berat_kotor_g = berat_bersih_g = jumlah_bahan` tanpa label kotor/bersih; S34 BDD: 305 baris P1, 320 baris P2; BDD 100 belum terbukti terukur; risiko BDD ganda/tidak diterapkan.
- **625/625 baris / 120 resep** tidak memiliki yield masak, berat matang, atau berat porsi tervalidasi; S34 Prioritas P1 625/625; S351 `cooking_yield_status` UNKNOWN 120/120.
- **BP0012** memiliki `bdd_persen` kosong di 03 (tidak dipakai resep V2).
- Basis gizi: 47 baris `100 g bagian dapat dimakan`, 23 baris `100 g (estimasi uji)`, 2 baris `100 ml (estimasi uji)`, 1 baris garam asumsi NaCl murni.
- Rincian per ID: `CROSS_DATASET_UNIT_CONDITION_AUDIT.csv` (73 baris).

### 2.4. Provenance dan status kualitas

- **Gizi:** master asli 73/73 `unverified`; S33: **3 verified** (BP0001, BP0002, BP0004 terhadap TKPI lokal halaman PDF 16/17, AR001/AR006/AP006), **26 estimated**, **44 unverified**. 47 baris asli bersumber `panganku.csv` tanpa edisi/URL (SRC006 penyedia tidak terdokumentasi); 25 estimasi model; 1 stoikiometri garam. **412 sel nutrien kosong** (58/73 baris punya ≥1 sel kosong; vitamin A 57 sel kosong; vitamin C 29; 84 nilai nol). S34: **250/625 baris resep** terkait bahan karantina gizi S33.
- **Harga:** asli 56 `asumsi_uji` + 16 `bersumber_sekunder_teridentifikasi` + 1 `asumsi_biaya_nol`; S36: **9 VERIFIED, 13 REVIEWED, 51 UNVERIFIED**; 22 nilai berubah. Wilayah S36: **22 Kabupaten Madiun, 1 Kota Madiun (BP0066), 50 Jawa Timur (proxy)**; asli: 5 Kabupaten, 4 Kota Madiun, 56 Jatim proxy, 8 Jatim. Sumber S36 19 buah: 5 OFFICIAL_PRIMARY_VERIFIED, 1 OFFICIAL_SECONDARY, 10 SECONDARY, 2 SNIPPET_ONLY, 1 INACCESSIBLE.
- **Lokal:** asli 9 `verified_sumber_resmi` + 1 `missing`; URL lama BPS (slug 2023) menampilkan "Gagal Memuat Tabel Statistik"; S37 memverifikasi 9 angka via DDA 2026 (S01) dan menemukan Semangka 350 kuintal di Tabel 5.1.4 untuk LOC010 (belum diterapkan). S37: 30 bukti produksi, 21 bukti pasar, 14 keduanya, 7 pasar saja, 16 produksi saja, 28 evidence insufficient, 7 identity unresolved, 1 not applicable; hanya **1/73 musiman** (BP0001, dari media sekunder; BPS April puncak 69.944 ton GKG/Februari terendah 5.208 ton GKG), 72 NO_SEASONAL_EVIDENCE; 0 regional/national proxy only.
- **Alergen:** asli 59 unknown (59 ID) + 14 kandidat (12 ID); semua sumber generik; cross-contact 73/73 `belum_diketahui`. S38 companion: **13 CONTAINS, 1 UNKNOWN (BP0032), 59 NO_KNOWN_ALLERGEN**; kualitas **42 VERIFIED, 30 REVIEWED, 1 UNVERIFIED**; cross-contact **73/73 UNKNOWN**; **not_guaranteed_free=ya 73/73**. S38 13 sumber: 3 OFFICIAL_PRIMARY_VERIFIED (BPOM 31/2018, BPOM 20/2021, Codex CXS 1-1985), 1 OFFICIAL_SECONDARY (Handbook BPOM 2024), 7 SECONDARY (termasuk transkripsi label pihak ketiga dan kutipan SNI akademik), 2 SNIPPET_ONLY.
- **Resep:** asli 625/625 `status_resep=draft_recipe_estimasi_uji`, sumber tunggal rekonstruksi internal; S35 mengubah 9 kuantitas/berat (7 resep) + 38 metode, 135 entri changelog; S351 menyatakan 7/7 resep perubahan NEEDS_HUMAN_REVIEW (basis 1 porsi tidak terbukti), 38 menu berubah kategori, 98 menu full page + 1 dokumen resmi, 11 halaman tidak lengkap, 10 tidak dapat diakses; 120/120 yield UNKNOWN.
- **Historis 09:** 120/120 `unverified_historis`, tetapi `tag_alergi` mismatch **59/120** terhadap 04+S38 (4 "Tidak Ada" berisi alergen turunan: H33 kedelai, N19 kacang, S06 dan S09 seledri; 30 menu kekurangan tag; 36 tag berlebih), 13/13 angka produksi lokal dalam `bahan_lokal_madiun` berbeda dari BPS 2026/S37, dan `cocok_untuk_mbg=True` 120/120 vs 01 master `cocok_untuk_mbg` kosong 120/120.
- **Estimasi 10/11:** masing-masing 120 baris `estimasi_uji`; 10 berbasis draft recipe tanpa koreksi BDD/susut masak/minyak terserap/hasil matang; 11 belum diperbarui setelah 22 harga S36 dan 9 kuantitas S35 berubah.
- Rincian: `CROSS_DATASET_PROVENANCE_AUDIT.csv` dan `CROSS_DATASET_QUALITY_STATUS_AUDIT.csv`.

## 3. Anomali — statistik dan daftar

Total **33** anomali:
- **P0 Critical: 3** — (1) BP0030/BP0044 dua baris alergen; (2) BP0009/BP0010 tanpa baris alergen; (3) 09 historis tag alergi mismatch 59/120 (4 menu "Tidak Ada" berisi alergen).
- **P1 High: 17** — satuan/BDD/yield, harga/wilayah, identitas ambigu/Nanas/kondisi, NHR S35, provenance gizi, lokal FK/identitas/klaim historis, cross-contact 73 UNKNOWN, dan drift DB pra-audit.
- **P2 Medium: 9** — snapshot S32 CRLF, status gizi/master, URL lokal, LOC010, BDD BP0012, vokabuler status, 28 bahan tak dipakai resep, nama latin, file estimasi stale.
- **P3 Low: 4** — 7 flag review S38, status/laporan S35, placeholder ID DAFTAR, nama BP0070.

**P0:**
- **ANO-001 (P0)** — Baris alergen ganda untuk BP0030 dan BP0044 dengan klaim komponen berbeda — ID: BP0030; BP0044.
- **ANO-002 (P0)** — BP0009 (Ayam, daging) dan BP0010 (Sapi, daging, kurus) tidak memiliki baris alergen — ID: BP0009; BP0010.
- **ANO-003 (P0)** — 09_nilai_gizi_hidangan_historis_uji.csv tag_alergi tidak konsisten dengan resep 04 + S38 — ID: 59 hidangan mismatch: 4 Tidak Ada padahal ada alergen; 30 tag kurang; 36 tag berlebih.

**P1:**
- **ANO-004 (P1)** — BP0033 Minyak kelapa sawit memiliki satuan_dasar kosong di master — ID: BP0033.
- **ANO-005 (P1)** — 06_ketersediaan_bahan_lokal.csv: 10/10 observasi memiliki id_bahan kosong — ID: 10 observasi (LOC001-LOC010).
- **ANO-006 (P1)** — 40 baris resep ber-satuan ml (BP0032/BP0073) tanpa berat kotor/bersih dan tanpa densitas — ID: BP0032; BP0073; 40 baris resep.
- **ANO-007 (P1)** — 585 baris resep g: berat_kotor_g = berat_bersih_g = jumlah_bahan tanpa dasar BDD/trimming eksplisit — ID: 585 baris g; 45 bahan resep.
- **ANO-008 (P1)** — Tidak ada data hasil masak/berat matang/yield untuk 625 baris dan 120 resep — ID: 120 hidangan; 625 baris.
- **ANO-009 (P1)** — 51/73 harga UNVERIFIED masih berupa angka placeholder di 05_harga_bahan_remediated.csv — ID: BP0002,BP0003,BP0004,BP0006,BP0007,BP0012,BP0014,BP0015,BP0016,BP0017,BP0024,BP0025,BP0026,BP0027,BP0028,BP0029,BP0030,BP0031,BP0032,BP0034,BP0035,BP0037,BP0038,BP0039,BP0040,BP0042,BP0043,BP0044,BP0045,BP0046,BP0047,BP0048,BP0050,BP0051,BP0052,BP0054,BP0055,BP0058,BP0059,BP0060,BP0061,BP0062,BP0063,BP0064,BP0065,BP0066,BP0067,BP0068,BP0069,BP0070,BP0071.
- **ANO-010 (P1)** — 11 ID master masih berstatus ambigu dan belum diputuskan — ID: BP0030; BP0034; BP0037; BP0040; BP0042; BP0046; BP0050; BP0052; BP0059; BP0062; BP0066.
- **ANO-011 (P1)** — Duplikasi Nanas BP0045/BP0070 tetap dua ID terpisah tanpa keputusan kanonik — ID: BP0045; BP0070.
- **ANO-012 (P1)** — 15 kondisi bahan berbeda antara master asli, S32 remediated, dan asesmen S37/S38 — ID: BP0003; BP0005; BP0028; BP0029; BP0031; BP0036; BP0038; BP0039; BP0047; BP0049; BP0053; BP0058; BP0060; BP0063; BP0072.
- **ANO-013 (P1)** — S35 mengubah 9 kuantitas/berat pada 7 resep yang kemudian ditandai NEEDS_HUMAN_REVIEW oleh S351 — ID: 7 hidangan: H34; H36; H37; K03; K04; N01; S02.
- **ANO-014 (P1)** — 412 sel nutrien kosong pada 03_komposisi_gizi.csv tanpa semantik NULL eksplisit — ID: 58 bahan memiliki >=1 sel kosong; vitamin_a_ug 57 kosong.
- **ANO-015 (P1)** — Seluruh 73 bahan memiliki risiko kontaminasi silang belum_diketahui/UNKNOWN tanpa bukti fasilitas — ID: 73 bahan.
- **ANO-016 (P1)** — Hanya 3/73 komposisi gizi berstatus verified; 47 sumber panganku.csv tanpa edisi/URL dan 25 estimasi model — ID: BP0001; BP0002; BP0004 verified; 70 lain tidak verified.
- **ANO-017 (P1)** — 05_harga_bahan.csv asli mencampur 5 Kabupaten Madiun, 4 Kota Madiun, 56 proxy Jatim, dan 8 Jatim — ID: BP0001; BP0008; BP0009; BP0066; 64 baris non-Kabupaten.
- **ANO-018 (P1)** — 7 ID berstatus IDENTITY_UNRESOLVED pada asesmen komoditas lokal S37 — ID: BP0002; BP0012; BP0035; BP0037; BP0052; BP0058; BP0066.
- **ANO-019 (P1)** — 09_nilai_gizi_hidangan_historis_uji.csv memuat 13 angka produksi lokal lama dan MBG=True 120/120 yang berbeda dari data terkini — ID: B01-B15; 120 hidangan.
- **ANO-033 (P1)** — Database development sudah berbeda dari hash yang tercatat Stage 5B.3.5.1–5B.3.8 sebelum audit dimulai — ID: ~/.nutrivillage/nv_demo.db.

**P2:**
- **ANO-020 (P2)** — Snapshot S32 02_master_bahan_pangan_snapshot.csv berbeda byte dari master asli (CRLF vs LF) — ID: 02_master_bahan_pangan_snapshot.csv.
- **ANO-021 (P2)** — S33 menandai BP0001/BP0002/BP0004 verified, sementara master asli tetap 73 unverified — ID: BP0001; BP0002; BP0004.
- **ANO-022 (P2)** — 9 baris 06 berstatus verified_sumber_resmi tetapi URL BPS lama gagal memuat tabel — ID: LOC001-LOC009.
- **ANO-023 (P2)** — LOC010 Semangka memiliki nilai kosong/status missing; bukti 350 kuintal ditemukan S37 tetapi belum diterapkan — ID: LOC010; BP0069.
- **ANO-024 (P2)** — BP0012 Ikan teri memiliki bdd_persen kosong di 03_komposisi_gizi.csv — ID: BP0012.
- **ANO-025 (P2)** — Vokabuler status kualitas tidak seragam antardomain/file (Indonesia/lowercase/UPPERCASE/kelas alergen) — ID: 73 bahan; 120 resep; 73 harga; 73 alergen.
- **ANO-026 (P2)** — 28/73 bahan master tidak dipakai pada 04_resep_bahan.csv — ID: BP0004; BP0012; BP0015; BP0020; BP0021; BP0024; BP0026; BP0028; BP0029; BP0034; BP0035; BP0039; ....
- **ANO-027 (P2)** — Semua 73 nama_latin kosong di master asli; S32 hanya 38 kandidat belum terverifikasi — ID: 73 bahan; 38 di S32.
- **ANO-028 (P2)** — 10_estimasi_gizi dan 11_estimasi_biaya belum diregenerasi setelah S33/S35/S36 — ID: 120 hidangan; 120 baris masing-masing.

**P3:**
- **ANO-029 (P3)** — 7 bahan CONTAINS VERIFIED memiliki needs_human_review=tidak meskipun cross-contact 73 UNKNOWN — ID: BP0005; BP0006; BP0007; BP0008; BP0011; BP0013; BP0071.
- **ANO-030 (P3)** — Companion S35 masih status_resep=draft untuk 625 baris; laporan S35 menyebut 1 snippet padahal S351 menyatakan 7/7 halaman penuh — ID: 625 baris; 7 resep.
- **ANO-031 (P3)** — DAFTAR_DATA_BELUM_TERSEDIA memiliki 3 nilai id_entitas berupa placeholder non-ID — ID: 120 hidangan; 26 bahan; 73 bahan.
- **ANO-032 (P3)** — Nama tampilan BP0070 berbeda: "Nanas, segar" di S32 vs "Nanas" di asli/S33/S37/S38 — ID: BP0070.

Bukti lengkap tiap anomali ada di `CROSS_DATASET_ANOMALY_REGISTER.csv`.

## 4. Risiko perhitungan per domain

Register lengkap: `CROSS_DATASET_CALCULATION_RISK_REGISTER.csv` — **31 risiko** (P0=3, P1=22, P2=6; per domain: ALERGEN=8, BIAYA=7, LOKAL=7, NUTRISI=9).

- **NUTRISI (9 risiko):** BP0033 unit; 40 baris ml tanpa density; 585 baris g BDD; 625 baris yield/porsi; hanya 3/73 gizi verified dan 250/625 baris terkait karantina; 412 sel kosong; 11 identitas ambigu; BP0012 BDD kosong; 10_estimasi stale.
- **BIAYA (7):** 51 harga UNVERIFIED numerik; region/proxy dan BP0066 Kota Madiun/beras menir; 9 kuantitas S35 NHR; BP0033 unit; 40 baris ml/harga per liter; 11_estimasi stale.
- **LOKAL (7):** 10 observasi tanpa FK; 52/73 tanpa bukti pasar; 35/73 tanpa bukti lokal langsung; produksi bukan pasar; 72/73 tanpa musim; 7 identitas unresolved; Kota/Jatim proxy; 09 angka lokal/MBG lama; LOC010 kosong.
- **ALERGEN (8):** 09 tag mismatch; BP0030/BP0044 baris ganda; BP0009/BP0010 hilang; 73/73 cross-contact UNKNOWN; sumber generik/NO_KNOWN_ALLERGEN bukan bebas; BP0032 tetap UNKNOWN; produk olahan BP0030/BP0044/BP0029 product-dependent; 7 flag review tidak.

**Contoh dampak konkret:** importer yang memakai `id_bahan` unik untuk 07 dapat membuang salah satu alergen BP0030/BP0044; mesin biaya yang menjumlahkan 73 harga dapat memasukkan 51 placeholder UNVERIFIED; perhitungan gizi yang mengisi blank=0 akan kehilangan 412 sel mikronutrien; engine yang mengonversi BP0032/BP0073 dengan 1 ml=1 g akan salah menghitung 40 baris volume; rekomendasi lokal yang menganggap 09 `cocok_untuk_mbg=True` atau tag alergi "Tidak Ada" akan memberi klaim yang tidak didukung.

## 5. Konsistensi antarhasil remediasi (konflik yang ditemukan)

| Remediasi | Baris/ID | Snapshot vs asli | Temuan konsistensi |
|---|---|---|---|
| S32 Master | 73 ID; 55 baris berubah (1 nama, 38 latin, 15 kondisi, 55 catatan) | **TIDAK byte-identik**: 17.930 vs 17.856 byte; CRLF vs LF; parsed rows identik | Snapshot SHA `985859...` vs asli `bbb9e8...`; kondisi berbeda dari S37/S38; BP0070 nama beda; status_data tetap 73 unverified |
| S33 Gizi | 73 ID; nilai gizi tidak berubah; status/sumber/catatan berubah | Byte-identik | 3 verified/26 estimated/44 unverified; 3 verified konflik dengan master 73 unverified; memakai pasangan identitas S32 |
| S34 Resep | 625 baris; tidak ada perubahan data | Byte-identik | 18 baris P0 (identitas ambigu); 625 yield P1; 77 baris BP0033 satuan master kosong |
| S35 Resep discovery | 625 baris; 9 kuantitas/berat (7 resep), 38 metode, 135 changelog | Byte-identik | Companion memuat kandidat NHR; S351 7/7 NHR; laporan S35 menyebut 1 snippet vs S351 7/7 full page; status_resep companion tetap draft 625/625 |
| R351 Verifikasi | 120 menu; 98 full page + 1 dokumen resmi; 11 incomplete; 10 inaccesssible; 38 downgrade match; 7/7 NHR | N/A | Tidak ditimpa; S35 tidak diubah; status review terbaru harus memakai R351 |
| S36 Harga | 73 ID; 22 harga berubah; 51 UNVERIFIED; 9/13/51; 22 Kab/1 Kota/50 Jatim | Byte-identik | Harga numerik UNVERIFIED; wilayah proxy; S11 juga dipakai S37 (bukan bukti independen); BP0066 city proxy |
| S37 Lokal | 73 asesmen; 10 observasi; 14 sumber (7 primary, 1 official secondary, 5 secondary, 1 inaccessible) | Byte-identik (06 → snapshot) | 10/10 id_bahan kosong; 7 identity unresolved; 35 tanpa bukti lokal; hanya 1 musiman; LOC010 alternate belum diterapkan |
| S38 Alergen | 73 companion ID unik; 13 CONTAINS/1 UNKNOWN/59 NO_KNOWN; 42/30/1; cross 73 UNKNOWN | Byte-identik (07 → snapshot) | Companion menyelesaikan 2 missing + 2 duplicate IDs; 73/73 not guaranteed free; cross 73 UNKNOWN; 7 needs_human_review=tidak; file asli tidak diganti |
| DB development | 700.416 byte sekarang | N/A | Berbeda dari hash laporan sebelumnya (`de314...`, 675.840 byte) sebelum audit dimulai; tidak berubah selama audit; ANO-033 |

**Kesimpulan konflik:** angka pokok (jumlah baris/ID) konsisten dan snapshot S33/S34/S35/S36/S37/S38 byte-identik dengan aslinya; konflik utama adalah **versi identitas/kondisi master (S32 vs asli vs S37/S38)**, **status/kualitas (S33/S35/R351 vs master)**, **snapshot S32 CRLF**, **NHR S35 vs R351**, dan **database drift sebelum audit**. Tidak ada konflik yang diselesaikan dengan menebak; semuanya dicatat.

## 6. Prioritas remediasi sebelum integrasi

`CROSS_DATASET_REMEDIATION_PRIORITY.csv` memuat **12 tindakan** dengan dependensi. Urutan tinggi:
1. **P0** — selesaikan duplikasi baris BP0030/BP0044 dan tambahkan baris BP0009/BP0010 melalui review; jangan hilangkan komponen. Rekonsiliasi/deprecate tag alergi 09 historis.
2. **P1** — putuskan versi master kanonik, 11 ID ambigu, duplikasi Nanas, 15 kondisi, nama BP0070; tetapkan satuan BP0033; tutup gap density/BDD/yield; review 7 resep S35 NHR; gate harga; perbaiki FK lokal; gate provenance gizi; pertahankan gate cross-contact alergen; verifikasi baseline DB.
3. **P2/P3** — metadata snapshot, vokabuler status, 28 bahan tak dipakai resep, nama latin, file estimasi uji stale, placeholder ID, flag review alergen.

**Jangan mengintegrasikan companion ke dataset utama atau database sebelum tindakan P0/P1 selesai dan disetujui manusia.** Stage ini tidak mengubah status/remediasi apa pun.

## 7. Integritas file, source code, dan database

- Seluruh hash file input sebelum vs sesudah: **True**; file berubah: **0**.
- Hash agregat sebelum/sesudah (5 kelompok): **identik** — lihat `CROSS_DATASET_INTEGRITY_SNAPSHOT.md`.
- `06_ketersediaan_bahan_lokal.csv` SHA256 `f597473c296290b96470e75c5ba06277b8562b6c16ce49130aefa1bd3c651d75`; snapshot S37 byte-identik: True.
- `07_alergen_bahan.csv` SHA256 `8fa9b8c60d30ed4c46fa7661f86840a83c92d5135f0934a14c949883db5c5f85`; snapshot S38 byte-identik: True; companion 73 ID unik (file asli tidak diganti).
- `02_master_bahan_pangan.csv` SHA256 `bbb9e8258348773ecebc2ae209444b2a4e668c41467973650d150237f5d5d102`; `03_komposisi_gizi.csv` `bcb4f1580efa660d12efa53ba92d1d941f3612b042469144dcd980541dd14000`; `04_resep_bahan.csv` `978b9b78d3cfa533f3a85fdd20614d90622abe93f5dc66a5a09674e6b879fcdb`; `05_harga_bahan.csv` `d2288505277e8bcdc6394a17d6b28c3473b665a41627002d910983e47fd9a17f`.
- DB development: SHA256 sebelum `7aac9943638ef3d14f4b5913cc5b14930203e7928b0e02a4e5b892dc0aede622` = sesudah `7aac9943638ef3d14f4b5913cc5b14930203e7928b0e02a4e5b892dc0aede622`; MD5 `5af82f802eb5a74cefa18b32888538b3`; ukuran 700416 byte; **tidak berubah selama audit**. Namun baseline DB sudah berbeda dari laporan tahap sebelumnya; lihat ANO-033.
- Source code backend/frontend dan folder Document sebelumnya: hash agregat identik sebelum/sesudah. Tidak ada perubahan schema, ORM, migration, importer, backend, API, frontend, recommender, atau formula.
- Git: tidak ada repositori; branch/commit N/A.

## 8. Keterbatasan audit

- Audit tidak melakukan verifikasi lapangan, pengukuran densitas/BDD/yield, atau uji lab; semua temuan berbasis file dan bukti yang tersedia.
- 09 historis adalah file uji tampilan berstatus `unverified_historis`; temuan tag alergen/lokal/MBG tetap dicatat karena file berada di DatasetV2 dan dapat disalahgunakan.
- Sumber sekunder/transkripsi label alergen (Aurodigo, kutipan SNI akademik) tidak setara label pabrik/regulator; S38 sudah menandai keterbatasan.
- Perubahan DB development sebelum audit tidak dapat ditelusuri penyebabnya dari file; diperlukan verifikasi manusia/operasional.
- Prioritas P0/P1/P2/P3 adalah penilaian audit berbasis dampak; bukan keputusan integrasi.

## 9. Rekomendasi tahap berikutnya

1. **Lakukan Stage 5B.3.10 — Pre-Integration Remediation Gate & Human Review** (jangan dijalankan otomatis): selesaikan P0 (alergen 07 duplicate/missing, 09 tag) dan seluruh P1; tetapkan satu master kanonik; putuskan 11 ID ambigu, Nanas, 15 kondisi.
2. Perbaiki dan verifikasi: satuan BP0033; density BP0032/BP0073; BDD/kotor-bersih/yield/porsi; status harga/wilayah; FK lokal; provenance gizi; cross-contact alergen; baseline DB.
3. Setelah P0/P1 selesai, regenerasi file estimasi uji 10/11 dan perbarui laporan/companion terkait dengan persetujuan; jangan mengubah file asli pada audit ini.
4. Baru setelah review manusia dan persetujuan eksplisit, rencanakan integrasi terkontrol; jangan mengimpor companion atau mengubah database sekarang.

## 10. Daftar output

1. `CROSS_DATASET_FILE_INVENTORY.csv`
2. `CROSS_DATASET_ID_INTEGRITY.csv`
3. `CROSS_DATASET_FOREIGN_KEY_AUDIT.csv`
4. `CROSS_DATASET_INGREDIENT_IDENTITY_AUDIT.csv`
5. `CROSS_DATASET_UNIT_CONDITION_AUDIT.csv`
6. `CROSS_DATASET_PROVENANCE_AUDIT.csv`
7. `CROSS_DATASET_QUALITY_STATUS_AUDIT.csv`
8. `CROSS_DATASET_CALCULATION_RISK_REGISTER.csv`
9. `CROSS_DATASET_ANOMALY_REGISTER.csv`
10. `CROSS_DATASET_REMEDIATION_PRIORITY.csv`
11. `CROSS_DATASET_INTEGRITY_SNAPSHOT.md`
12. `CROSS_DATASET_VALIDATION.md`
13. `CROSS_DATASET_FINAL_REPORT.md`

**STOP — Stage 5B.3.9 selesai. Tidak memulai Stage 5B.3.10, tidak melakukan remediasi tambahan, tidak mengintegrasikan companion ke dataset utama/database, dan tidak mengubah importer/recommender/backend/frontend.**
