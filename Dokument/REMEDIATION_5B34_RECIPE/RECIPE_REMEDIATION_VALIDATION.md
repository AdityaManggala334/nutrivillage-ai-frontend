# Validasi Remediasi Resep & Komponen — Stage 5B.3.4

Tanggal: 2026-12-19T17:00:08  
Folder output: `Dokument/REMEDIATION_5B34_RECIPE/`

## 1. Baseline dan Inventaris Aktual

- Dataset aktual: `DatasetV2/NutriVillage_AI_Dataset_FINAL_UJI/`.
- **Catatan struktur aktual:** DatasetV2 tidak memiliki file terpisah `04_resep.csv` dan `04_resep_komponen.csv`; file aktual adalah **`04_resep_bahan.csv`** (625 baris, 12 kolom) yang menggabungkan ID resep dan baris komponen.
- Baseline aktual: **120 id_resep unik, 120 id_hidangan unik, 45 id_bahan unik, 625 baris komponen**.
- Snapshot komponen: `04_resep_komponen_snapshot.csv` (byte-identik dengan `04_resep_bahan.csv`; SHA256 `978b9b78d3cfa533f3a85fdd20614d90622abe93f5dc66a5a09674e6b879fcdb`).
- `04_resep_snapshot.csv` dan `04_resep_remediated.csv` adalah view header resep terderivasi (120 baris, 1 baris per id_resep) dari `04_resep_bahan.csv` + `01_master_hidangan.csv`; bukan file sumber baru dan tidak mengubah dataset asli.
- `04_resep_komponen_remediated.csv` adalah salinan byte-identik `04_resep_bahan.csv` (tidak ada perubahan data karena tidak ada bukti sumber primer/yield/porsi/density yang cukup).
- Hash sumber `04_resep_bahan.csv` sebelum = sesudah = `978b9b78d3cfa533f3a85fdd20614d90622abe93f5dc66a5a09674e6b879fcdb`.

## 2. Validasi Struktur dan Relasi

- Kelas komponen: field sama = True; jumlah baris 625 = True; isi byte-identik dengan snapshot = True; urutan ID sama = True.
- ID unik: 120 id_resep, 120 id_hidangan, 45 id_bahan.
- Semua FK `id_bahan -> master` dan `id_hidangan -> master menu` valid: True; pasangan duplikat `(id_resep,id_bahan)`: 0.
- Seluruh 120 menu di `01_master_hidangan.csv` memiliki minimal satu baris komponen; rentang 1–9 baris per resep; 18 resep 1 komponen.
- Satuan aktual: {'g': 585, 'ml': 40}; `g` 585, `ml` 40; tidak ada satuan rumah tangga.
- Semua `jumlah_bahan` positif; untuk 585 baris `g`, `jumlah_bahan = berat_kotor_g = berat_bersih_g`; untuk 40 baris `ml`, `berat_kotor_g` dan `berat_bersih_g` kosong.
- Sumber semua 625 baris: rekonstruksi internal tanpa sumber primer; status semua `draft_recipe_estimasi_uji`; metode pengolahan generik sama semua.
- Kolom `berat_hasil_masak_g`, `jumlah_porsi`, `berat_per_porsi_g`, `density` tidak tersedia di 04; tidak ditambahkan ke CSV komponen; view header mengisi ketiganya dengan `unknown`.

## 3. Validasi Status dan Klasifikasi

- Klasifikasi kualitas resep (120): {'D_karantina': 112, 'C_draft_rekonstruksi': 8}.
- A (siap ditinjau): 0; B (siap dengan catatan): 0; C draft/rekonstruksi: 8; D karantina: 112.
- D karantina = resep dengan minimal satu komponen memakai bahan dalam `NUTRITION_QUARANTINE_REGISTER.csv` Stage 5B.3.3 (11 identitas ambigu, BP0045/BP0070 duplikasi Nanas, 27 kondisi unknown termasuk volume/oil); 112 resep.
- 11 identitas ambigu Stage 5B.3.2: BP0030, BP0034, BP0037, BP0040, BP0042, BP0046, BP0050, BP0052, BP0059, BP0062, BP0066; semuanya ditandai pada audit identitas/karantina dan tidak ada penggantian ID.
- BP0045/BP0070 tetap dua ID terpisah; BP0045 dipakai 13 resep, BP0070 0 resep V2; tidak ada penggabungan/perubahan FK.
- Tidak ada resep yang dinyatakan verified/resmi; semua tetap draft/rekonstruksi.

## 4. Validasi Kuantitas, Berat, BDD, Yield, Metode, Minyak

- Kuantitas/satuan: 585 g, 40 ml; 40 baris ml tanpa density/berat; BP0033 minyak 77 baris (satuan master kosong/kondisi unknown); tidak ada konversi dilakukan; `1 ml = 1 g` tidak dipakai.
- Berat kotor/bersih/BDD: tidak ada baris yang mengubah BDD; 585 baris g memiliki gross=net=jumlah tanpa label basis; 40 baris ml kosong; BDD kosong BP0012 dan BDD 100 45 bahan tetap dicatat pada audit BDD; risiko BDD ganda/tidak diterapkan ditandai per komponen.
- Yield/porsi: seluruh 120 resep tidak memiliki berat hasil masak/jumlah porsi/berat per porsi di 04; semua `unknown`; total berat mentah **tidak** disamakan dengan hasil masak; 40 baris ml tidak dapat dihitung beratnya tanpa density.
- Metode: seluruh 625 memakai `metode_persiapan=cuci/potong sesuai bahan` dan `metode_pengolahan=sesuai nama hidangan; detail metode belum tervalidasi`; status metode unknown/generik; tidak ada kesimpulan metode dari nama resep.
- Minyak/bahan tambahan: BP0033 minyak 77 baris; BP0073 air 34; BP0032 santan 6; BP0056 garam 90; BP0057 gula pasir 2; BP0031 gula aren 1; BP0030 kecap 7; kategori khusus: {'bahan_utama_lainnya': 219, 'air': 34, 'santan_dengan_air': 6, 'bumbu_rempah': 189, 'garam': 90, 'minyak_kelapa_sawit': 77, 'kecap': 7, 'gula': 3}. Minyak dituangkan dicatat, terserap/retensi `unknown`; tidak diasumsikan 100%/0%; biaya memakai jumlah digunakan, bukan kemasan, tetapi tidak diverifikasi di file 04.
- Anomali/kuarantina: komponen terkait 250 baris; resep D 112 baris; total 362 baris di `RECIPE_QUARANTINE_REGISTER.csv`.

## 5. Integritas

- `04_resep_bahan.csv` SHA256 sebelum = sesudah = `978b9b78d3cfa533f3a85fdd20614d90622abe93f5dc66a5a09674e6b879fcdb`; snapshot komponen sama.
- Seluruh file `DatasetV2/`, `Dataset/`, output Stage 5B.3.2/5B.3.3, dan database development punya hash identik sebelum/sesudah: **True**.
- Database development `~/.nutrivillage/nv_demo.db` SHA256 = `de3147587c61250a1160780e903286f3a93d2d0a36c3a024e56b93e24b87447f`; tidak berubah.
- Tidak ada perubahan kode produksi, schema, model, importer, API, engine, recommender, frontend, dependensi, atau konfigurasi; seluruh output hanya di folder `/home/amputra/Downloads/Project Nutrivillage AI/NEW/Dokument/REMEDIATION_5B34_RECIPE`.

## 6. Keterbatasan dan Rekomendasi

- Dataset aktual hanya satu file gabungan `04_resep_bahan.csv`; file output `04_resep_remediated.csv` adalah view terderivasi yang didokumentasikan, bukan sumber baru.
- Tidak ada sumber resep primer, data yield memasak, jumlah porsi, berat per porsi, atau density; sehingga perubahan nilai/kuantitas tidak dilakukan.
- 16 resep memakai bahan beridentitas ambigu; 13 memakai Nanas BP0045; 36 memakai bahan volume ml; 112 memakai minimal satu bahan karantina Stage 5B.3.3; 77 memakai minyak dengan retensi/satuan belum jelas.
- Rekomendasi: verifikasi manusia identitas/kondisi/basis, ukur yield/porsi/density/retensi minyak, lengkapi sumber resep primer; jangan mengimpor atau mengganti dataset tanpa persetujuan.
