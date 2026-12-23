# Laporan Audit Kualitas Dataset NutriVillage AI — Stage 5B.3.1

Tanggal audit: 2026-12-19T16:33:29  
Sifat: **READ-ONLY** — tidak mengubah CSV, database, schema, engine, API, frontend, maupun konfigurasi.  
Folder laporan: `Dokument/AUDIT_5B31_DATASET_QUALITY/`

## 1. Executive Summary

Audit menemukan **DatasetV2 FINAL_UJI** sebagai dataset uji aktual dengan 120 menu, 73 bahan, 625 baris resep, 73 harga, 10 observasi produksi lokal, dan 73 baris alergen. Namun **importer aktif saat ini masih membaca skema legacy 57 menu** dari path eksternal `BAWAAN`; file V2 belum dikenali oleh `Importer.kenali()` maupun `muat()`.

Temuan utama:
- **P0:** 25 bahan memakai nilai gizi proksi estimasi uji tanpa sumber resmi; 11 identitas bahan ambigu; kunci ID V2 (`BP0001`/`K01`) belum dipetakan ke kode legacy dan berisiko duplikasi saat impor.
- **P1:** seluruh 625 baris resep adalah draft rekonstruksi internal; 40 baris ml tanpa density/berat; 28 bahan tidak dipakai resep; 1 BDD kosong dan 45 BDD 100 belum terbukti terukur; 57 harga asumsi (termasuk 1 harga nol) dan 64 harga berada di wilayah Jawa Timur/Kota Madiun bukan Kabupaten Madiun; data lokal adalah produksi tahunan tanpa `id_bahan`; tidak ada dataset musim di V2.
- **P2:** metadata alergen screening awal (59 belum diketahui, 14 kandidat, 2 bahan tanpa baris), provenance sumber belum tertaut ID, metadata V2 banyak tidak terpetakan ke model, registry referensi belum diimpor.
- **P3:** format angka dan penamaan kategori/kolom belum seragam; dokumentasi pemetaan perlu dilengkapi.
- Total backlog: **1003 finding** — {'P3': 2, 'P2': 167, 'P1': 792, 'P0': 42}.

Dataset asli dan database development tidak berubah: **IDENTIK — tidak ada file dataset/database yang berubah selama audit.**

## 2. Inventaris Dataset Aktual

Inventaris lengkap (path, format, baris, kolom, encoding, delimiter, ukuran, sha256, status penggunaan, hubungan) ada di `DATASET_INVENTORY.csv` (56 file).

Ringkasan lokasi:
- **`DatasetV2/NutriVillage_AI_Dataset_FINAL_UJI/`** — dataset final uji aktual: 01–12 + `DAFTAR_DATA_BELUM_TERSEDIA.csv` (13 CSV); status uji utama, belum terdukung importer aktif.
- **`DatasetV2/panganku.csv`** — ekstrak komposisi sumber 47 baris nilai gizi V2 (SRC006, provider tidak terdokumentasi).
- **`Dataset/`** — dataset legacy v2.2: 57 menu (`01_menu_komponen.csv` 57 baris), 1959 baris `02_bahan_gizi.csv`, 269 baris `03_resep_komponen.csv`, 73 harga, 26 AKG, 44 musim, 77 alergen, 1182 antropometri; sebagian identik hash dengan path eksternal default importer. Terdapat `04_harga_pangan_diperbarui_2026-12-10.csv` yang dapat menimpa `04_harga_pangan.csv` pada `muat()` karena prefix sama.
- **`Dataset/fase1a/`** — eksperimen historis (`data/` 65 menu/322 baris resep; `backup_original/` salinan legacy; laporan MD).
- **Path eksternal BAWAAN** — 12 CSV legacy, hash identik dengan `../Dataset`; dipakai default oleh `scripts/import_nutrivillage_dataset.py` meski berada di luar repository.
- **Backup dan arsip** — `backup_p0_2026-12-14/.../03_komposisi_gizi.csv`, `FASE_1A_NutriVillage.zip`, `NutriVillage_AI_Dataset_FINAL_UJI.zip`, `Dataset/TKPI.pdf`.
- **Dokumentasi** — `Dokument/SPESIFIKASI_FINAL_NUTRIVILLAGE_AI_UNTUK_OPENCODE.md`.

## 3. Hasil Audit Struktur

Rincian ada di `DATASET_STRUCTURAL_AUDIT.csv` (54 baris; status validasi: {'lulus': 20, 'warning': 15, 'error': 19}; prioritas temuan: {'P3': 2, 'P2': 14, 'P1': 17, 'P0': 1}).

- **Format/encoding:** seluruh CSV V2 dapat dibaca UTF-8/utf-8-sig dengan delimiter koma; tidak ada header duplikat; ID utama unik.
- **01_master_hidangan.csv:** 120 baris, ID unik `K/H/N/S/B/M` = {'K': 12, 'H': 38, 'N': 20, 'S': 30, 'B': 15, 'M': 5}; 120 nama unik; distribusi kategori aktual {'karbohidrat': 12, 'lauk_hewani': 38, 'lauk_nabati': 20, 'sayuran': 30, 'buah': 15, 'susu': 5} sesuai jumlah acuan tetapi memakai nama berbeda (`karbohidrat` vs pokok, `lauk_hewani` vs hewani, `lauk_nabati` vs nabati, `sayuran` vs sayur). Semua `tingkat_hidangan=komponen_piring`; `deskripsi` kosong 120, `cocok_untuk_mbg` kosong 120, `klaim_mbg_lama=True` tetapi `status_klaim_mbg=unverified`.
- **02_master_bahan_pangan.csv:** 73 baris; 73 ID unik; `nama_bahan` duplikat **Nanas** pada 2 baris (BP0045 BP0069 dan BP0070 B094; nama asli berbeda); 11 status ambigu; 42 kondisi `belum_diketahui`; 2 bahan `satuan_dasar=ml`; tidak ada kolom density; `nama_latin` kosong 73; `sumber_data` merujuk file legacy.
- **03_komposisi_gizi.csv:** 73 baris/73 ID bahan unik; relasi ke 02 lengkap; 47 baris `panganku.csv` (unverified histories), 25 baris estimasi proksi uji, 1 baris stoikiometri NaCl; **kolom gula_g tidak ada**; BDD kosong 1 baris (**BP0012 Ikan teri**, baris 13) dan 45 baris BDD 100; basis 100 ml estimasi uji untuk BP0032 Santan dengan air (baris 33) dan BP0073 Air (baris 74); banyak mikro kosong; nol mencurigakan tercatat per nilai.
- **04_resep_bahan.csv:** 625 baris, 120 `id_resep`/`id_hidangan` (semua menu tercakup), 45 bahan unik dari 73; tidak ada FK gagal/pasangan duplikat; 40 baris ml seluruhnya tanpa `berat_kotor_g`/`berat_bersih_g` (BP0073 34, BP0032 6); tidak ada kolom yield/jumlah porsi/berat porsi/density; seluruh baris draft.
- **05_harga_bahan.csv:** 73 baris, 73 ID bahan unik; 1 harga nol BP0073 (asumsi biaya nol); 2 harga liter (BP0032, BP0073); 56 `asumsi_uji` + 1 `asumsi_biaya_nol` + 16 `bersumber_sekunder_teridentifikasi`; 57 URL kosong; wilayah Kabupaten Madiun 5, Kota Madiun 4, Jawa Timur 64.
- **06_ketersediaan_bahan_lokal.csv:** 10 baris; `id_bahan` kosong 10/10; `jenis_data=produksi_tahunan` 10/10; nilai kosong 1 baris LOC010; 9 `verified_sumber_resmi` hanya untuk produksi resmi; tidak ada data musim/bulan/ketersediaan pasar di V2.
- **07_alergen_bahan.csv:** 73 baris untuk 71 bahan unik; BP0030 dan BP0044 masing-masing 2 baris; BP0009 dan BP0010 tidak memiliki baris; 59 `belum_diketahui_bukan_bebas_alergen`, 14 kandidat; seluruh risiko kontaminasi silang `belum_diketahui`.
- **08_referensi_sumber_data.csv:** 13 sumber unik; SRC006 tanpa URL/penyedia tidak terdokumentasi; terdapat sumber sekunder media/agregator/YouTube dan rujukan resep.
- **09–12/DAFTAR:** ID 09/10/11 cocok 120 menu; seluruhnya berlabel historis/estimasi uji; 09 `tag_alergi=Tidak Ada` pada 45 baris (tidak boleh dianggap bukti bebas alergen); DAFTAR 746 baris (127 tinggi, 426 sedang, 193 rendah).

## 4. Hasil Audit 120 Menu

- 120 ID terverifikasi (`K01–K12`, `H01–H38`, `N01–N20`, `S01–S30`, `B01–B15`, `M01–M05`), tidak ada ID/nama duplikat.
- Jumlah kategori: **karbohidrat 12, lauk_hewani 38, lauk_nabati 20, sayuran 30, buah 15, susu 5** — jumlah sama dengan acuan, tetapi nama kategori berbeda dari istilah acuan; perlu data dictionary.
- Seluruh 120 menu memiliki baris resep di 04; tiap menu 1–9 baris resep. Menu buah/susu/minuman komponen umumnya 1 baris.
- Menu tanpa sumber resep primer: **120/120** (semua `sumber_resep` rekonstruksi internal dan `status_resep=draft_recipe_estimasi_uji`).
- Menu tanpa deskripsi: 120/120; tanpa status kelayakan MBG: 120/120; klaim MBG/lokal lama berstatus `unverified` 120/120.
- Semua `tingkat_hidangan=komponen_piring`; dataset tidak menyediakan definisi hidangan lengkap vs komponen; `jenis_hidangan` berisi kategori bahan. Tidak ada menu yang boleh dianggap hidangan lengkap terverifikasi.

## 5. Hasil Audit 73 Bahan

Rincian per bahan ada di `INGREDIENT_IDENTITY_AUDIT.csv` (73 baris).

- Semua 73 `id_bahan` unik (`BP0001–BP0073`), tetapi 2 baris memakai nama tampilan sama **Nanas**: BP0045 (`B069`, kondisi belum diketahui) dan BP0070 (`B094`, segar); `nama_bahan_asli` keduanya berbeda. Jangan digabung tanpa bukti.
- **11 bahan berstatus ambigu:** BP0030 Kecap, BP0034 Balungan sapi, BP0037 Jagung muda, BP0040 Kelapa parut, BP0042 Kikil sapi, BP0046 Pisang kluthuk, BP0050 Asam jawa, BP0052 Cabai, BP0059 Jinten, BP0062 Merica, BP0066 Beras untuk kuah menir (rincian line/catatan di CSV).
- **42 bahan kondisi `belum_diketahui`**; 2 bahan bersatuan dasar `ml` (**BP0032 Santan dengan air**, **BP0073 Air**) tanpa density.
- `nama_latin` kosong 73/73; `bagian_bahan` kosong 70/73; `kandidat_duplikasi_dengan` terisi 8 baris yang merujuk kandidat duplikasi (tidak digabung).
- `sumber_data` seluruh bahan merujuk file legacy, bukan sumber V2/registry 08.
- Bahan yang dipakai resep hanya **45/73**; 28 bahan tidak dipakai resep (mis. BP0004 Bihun, BP0012 Ikan teri, BP0015, dan daftar lengkap di CSV/backlog). Bahan tanpa pemakaian tidak otomatis salah, tetapi perlu ditinjau relevansinya.
- Status identitas/kondisi belum diverifikasi manusia; metadata ini belum boleh dianggap fakta final.

## 6. Hasil Audit Komposisi Gizi

Rincian per nilai ada di `NUTRITION_QUALITY_AUDIT.csv` (1387 baris nilai nutrien/bdd).

- **47 baris** (`status_padanan=kandidat_langsung_belum_diverifikasi`, `status_sumber=unverified_historis`) berasal dari `panganku.csv` tanpa edisi/URL per baris; lineage Panganku/TKPI tidak boleh dianggap sumber independen.
- **25 baris** (`status_padanan=estimasi_proksi_untuk_uji`) adalah proksi estimasi uji, bukan TKPI/USDA/analisis lab; termasuk 2 basis `100 ml (estimasi uji)` (BP0032, BP0073).
- **1 baris** garam BP0056 dihitung stoikiometri NaCl murni (39,34% natrium), bukan analisis lab/TKPI.
- Semua 73 baris memiliki sumber nilai yang tercatat sebagai teks, tetapi **tidak ada `source_ref`, `source_url`, atau `value_status` per nutrien** di V2; status hanya tingkat baris/domain khusus.
- **BDD:** 1 kosong (BP0012 baris 13), 45 bernilai 100 (belum terbukti terukur), 27 nilai lain belum diverifikasi per baris.
- Nutrien kosong/NULL banyak pada mikro: serat 27, kalsium 26, fosfor 26, besi 26, natrium 27, kalium 28, tembaga 28, seng 28, vitamin B1 26, B2 28, niasin 28, vitamin A 57, karoten 28, vitamin C 29; NULL bukan nol. Nilai nol mencurigakan (mis. besi 1, natrium 1, vitamin C 15, karoten 14) perlu dicek apakah benar nol atau data hilang.
- **Gula (`gula_g`) tidak tersedia** di 03 V2; tidak boleh diisi 0.
- Tidak ada nilai negatif; format float memiliki artefak representasi (`1.7000000000000002`) — P3.

## 7. Hasil Audit Resep

Rincian per baris ada di `RECIPE_QUALITY_AUDIT.csv` (625 baris).

- 625 baris, 120 hidangan, 120 `id_resep`, tidak ada pasangan `(id_resep,id_bahan)` duplikat; semua `id_hidangan` dan `id_bahan` valid terhadap master.
- Seluruh 625 baris: `status_resep=draft_recipe_estimasi_uji`, `sumber_resep=rekonstruksi internal berbasis nama hidangan/kategori; tanpa sumber resep primer`, `metode_persiapan=cuci/potong sesuai bahan`, `metode_pengolahan=sesuai nama hidangan; detail metode belum tervalidasi`; pemetaan bahan dapat generik/proksi dan beberapa varietas tidak identik.
- **40 baris satuan ml** (BP0073 Air 34, BP0032 Santan dengan air 6): `berat_kotor_g` dan `berat_bersih_g` kosong; tidak ada density; asumsi 1 ml = 1 g tidak boleh dianggap fakta terverifikasi.
- Untuk 585 baris satuan g: `jumlah_bahan = berat_kotor_g = berat_bersih_g`; belum ada penerapan BDD/berat kotor-berat bersih yang terdokumentasi per baris.
- Dataset 04 tidak memiliki kolom `berat_hasil_masak_g`, `jumlah_porsi`, `berat_porsi_g`, atau `density`; `servings` target katalog satu porsi belum dapat dibuktikan dari V2. Importer legacy default `servings=4` untuk hidangan/1 komponen—berpotensi menyesatkan bila V2 diadaptasi tanpa data porsi.
- Semua baris membutuhkan verifikasi manusia sebelum dijadikan resep faktual.

## 8. Hasil Audit Harga

Rincian 73 baris ada di `PRICE_QUALITY_AUDIT.csv`.

- 73 harga untuk 73 bahan, semua `id_bahan` valid; tanggal 2026-12-09/11/13, semua terisi; 1 harga nol BP0073 (air, asumsi biaya nol).
- Status verifikasi: `asumsi_uji` 56, `asumsi_biaya_nol` 1, `bersumber_sekunder_teridentifikasi` 16. Tidak ada satu pun berstatus verified/reviewed/estimated kanonik; 57 URL kosong.
- Klasifikasi wilayah: Kabupaten Madiun **5**, Kota Madiun **4** (termasuk 1 proxy beras), Provinsi Jawa Timur **64**; wilayah lain 0; tidak diketahui 0. Harga provinsi/kota **tidak boleh dianggap harga Kabupaten Madiun**.
- Satuan: 71 kg, 2 liter (BP0032 Santan dengan air, BP0073 Air); tidak ada `price_basis`, `package_size`, `package_unit` di V2 05; tidak boleh membandingkan kg vs liter tanpa density/basis.
- Sumber sekunder berasal dari PIHPS/panganindonesia, SP2KP/Katadata, Siskaperbapo/Akurat, dan KompasTV Pasar Pagotan (YouTube); semuanya perlu verifikasi sumber primer.
- 56 harga asumsi pengujian dan 1 asumsi nol tidak boleh dipakai sebagai klaim harga pasar operasional.

## 9. Hasil Audit Lokal dan Musiman

Rincian ada di `LOCAL_SEASONAL_AUDIT.csv` (11 baris termasuk ketiadaan data musim).

- `06_ketersediaan_bahan_lokal.csv`: 10 observasi, semuanya `wilayah=Kabupaten Madiun`, `tahun=2025`, `jenis_data=produksi_tahunan`, satuan kuintal, instansi BPS Kabupaten Madiun, URL BPS yang sama; **`id_bahan` kosong 10/10** sehingga belum terhubung ke master 73 bahan.
- Nilai produksi: 9 numerik, 1 kosong (`LOC010 Semangka`, status `missing`); jangan menganggap kosong sebagai nol. Nilai nanas sangat kecil (4.0 kuintal) diberi catatan ketidakpastian.
- Komoditas nama umum (Belimbing, Jeruk siam/keprok, Pisang) tidak otomatis sama dengan bahan spesifik; pemetaan perlu verifikasi manusia.
- `status_data=verified_sumber_resmi` hanya menunjukkan angka produksi berasal dari sumber resmi; **bukan** bukti ketersediaan pasar atau stok harian.
- **Tidak ada dataset musim/bulan atau ketersediaan pasar di DatasetV2**; jangan menyimpulkan musim dari produksi tahunan. File legacy `06_musim_pangan.csv` ada di `../Dataset` (44 baris berbasis nama bahan, bukan ID) dan tidak boleh dianggap setara dengan data V2.

## 10. Hasil Audit Alergen

Rincian ada di `ALLERGEN_AUDIT.csv` (75 baris termasuk 2 bahan tanpa baris).

- 73 baris alergen untuk 71 bahan unik; **BP0030** dan **BP0044** masing-masing 2 baris; **BP0009 (Ayam, daging)** dan **BP0010 (Sapi, daging, kurus)** tidak memiliki baris alergen.
- 59 baris `status_alergen=belum_diketahui_bukan_bebas_alergen` (status `belum_terverifikasi`), sumber hanya `identifikasi nama bahan`; 14 baris kandidat berdasarkan identitas bahan (`perlu_verifikasi_label_produk`), sumber `identifikasi bahan generik; bukan label produsen`.
- Seluruh 73 baris `risiko_kontaminasi_silang=belum_diketahui`; tidak ada bukti label produk/merek/fasilitas produksi.
- Tidak boleh ada klaim bebas alergen untuk 59 bahan belum diketahui maupun 2 bahan tanpa baris; token seperti `gandum/gluten (tergantung produk)`, `udang/krustasea`, `kacang tanah` memerlukan normalisasi ke AllergenStatus/token.
- 45 baris di `09_nilai_gizi_hidangan_historis_uji.csv` bertag `Tidak Ada` juga bukan bukti bebas alergen (hanya data uji historis).

## 11. Hasil Audit Sumber

Rincian ada di `SOURCE_TRACEABILITY_AUDIT.csv` (20 baris).

- Registry `08_referensi_sumber_data.csv` berisi 13 sumber: TKPI 2020/2017 dan USDA FDC (database komposisi resmi), BPS Kabupaten Madiun (data produksi resmi), SP2KP (portal resmi), panganku.csv (penyedia tidak terdokumentasi, URL kosong), PIHPS/panganindonesia, SP2KP/Katadata, Siskaperbapo/Akurat, KompasTV/Pasar Pagotan (sumber sekunder/agregator/media), Primarasa (contoh resep).
- Ketersediaan lokal: `panganku.csv` ada di `DatasetV2/`; `TKPI.pdf` ada di `Dataset/`; file/salinan sumber eksternal lain belum ada di repository (status `belum_ditemukan di repository`, bukan URL dikarang). Akses jaringan tidak diuji pada tahap read-only ini.
- Provenance tidak tertaut eksplisit: 01 `sumber_data=dataset_menu_bergizi_madiun_120_item.csv` (tidak ada di repo); 02 `sumber_data` merujuk file legacy; 03 `sumber_nilai` teks bebas (47 panganku, 25 estimasi generik, 1 stoikiometri); 05 `sumber` teks bebas tanpa `id_sumber`; 06 hanya URL BPS; 07 sumber generik tanpa registry.
- 47 nilai gizi dari panganku.csv tidak boleh dianggap sumber independen dari TKPI sampai lineage dan edisi dibuktikan; USDA FDC belum diimpor.

## 12. Hasil Audit Importer

Rincian ada di `IMPORTER_COMPATIBILITY_AUDIT.csv` (32 baris).

- **Kesenjangan utama:** importer aktif (`app/services/dataset_import.py`) dan endpoint `/admin/import` hanya mengenali nama file legacy (`01_menu_komponen`, `02_bahan_gizi`, `03_resep_komponen`, `04_harga_pangan`, `05_akg`, `06_musim_pangan`, `07_alergen_bahan`, `10_antropometri_zscore`). Semua file utama DatasetV2 (`01_master_hidangan` … `07_alergen_bahan` 8 kolom) tidak dikenali.
- `scripts/import_nutrivillage_dataset.py` memakai `BAWAAN` path eksternal di luar repo (`/home/.../NutriVillage_v2/Dataset`) yang identik hash dengan `../Dataset` legacy 57 menu, bukan DatasetV2 120 menu. Pengujian repository bergantung pada path eksternal tersebut.
- `muat()` pada `--sumber ../Dataset` akan membaca dua file berprefix `04_harga_pangan`; urutan sorted membuat `04_harga_pangan_diperbarui_2026-12-10.csv` menimpa `04_harga_pangan.csv` tanpa peringatan.
- Kolom V2 yang tidak terpetakan/hilang di model/importer: `nama_latin`, `subkelompok`, `bagian_bahan`, `catatan_kualitas`, `kandidat_duplikasi_dengan`, `jejak_gizi_id_lama`; `id_komposisi`/`kode_sumber_pangan`/`nama_pangan_sumber`/`status_padanan`/`status_sumber`; `nama_pasar`/`url_sumber`/`status_verifikasi`/`catatan` di harga; `price_basis`/`package_size`/`package_unit` tidak tersedia di V2; `metode_persiapan`/`status_resep`/`catatan` di resep; `alergen` token/status/verifikasi di alergen; seluruh 08–12 dan `DAFTAR_DATA_BELUM_TERSEDIA` tidak diimpor; `LocalProductionRecord` dan `NutritionVariant` belum punya jalur impor.
- **Default yang berisiko menutupi NULL:** `bdd_percent NOT NULL DEFAULT 100` (BP0012 kosong akan menjadi 100); importer legacy mengubah sel BDD kosong menjadi 100; `servings` default 4/1; `Price.status` alur approval terpisah dari `data_status`; `source`/`source_data` default tidak boleh dianggap provenans.
- Nama kolom gizi V2 berbeda dari `KOLOH_MESIN` legacy (`energi_kkal` vs `kalori_kcal`, `lemak_g` vs `lemak_total_g`, `vitamin_a_ug` vs `vitamin_a_rae_mcg`); V2 tidak memuat `gula_g`; importer legacy tidak boleh dipaksa membaca V2 tanpa adapter dan pemetaan status kualitas.
- Reimport: V2 memakai `BP0001`/`K01`/`R_K01`, legacy memakai `B001`/`M001`; tanpa strategi ID, reimport berisiko menduplikasi bahan/resep.

## 13. Matriks Temuan P0–P3

Backlog lengkap ada di `DATASET_REMEDIATION_BACKLOG.csv` (1003 finding): **P0=42, P1=792, P2=167, P3=2**.

| Kategori | P0 | P1 | P2 | P3 |
|---|---:|---:|---:|---:|
| alergen | 0 | 0 | 75 | 0 |
| harga | 0 | 68 | 5 | 0 |
| identitas_bahan | 11 | 5 | 57 | 0 |
| importer | 4 | 18 | 10 | 0 |
| ketersediaan_lokal_musim | 0 | 11 | 0 | 0 |
| komposisi_gizi | 25 | 48 | 0 | 0 |
| resep | 0 | 625 | 0 | 0 |
| struktur/identitas | 1 | 17 | 14 | 2 |
| sumber_provenance | 1 | 0 | 6 | 0 |

Ringkasan prioritas:
- **P0 — Critical:** 25 komposisi gizi proksi estimasi uji tanpa sumber resmi; 11 identitas bahan ambigu (risiko salah petakan gizi/harga/alergen); ketidakcocokan kunci ID V2 vs legacy dan pemetaan schema V2 ke importer.
- **P1 — High:** 625 baris resep draft tanpa sumber primer; 40 baris ml tanpa density/berat; kolom yield/porsi tidak ada; 1 BDD kosong dan 45 BDD 100; 57 harga asumsi/nol dan 64 harga provinsi/kota; seluruh 10 observasi lokal tidak terhubung `id_bahan` dan tidak ada data musim; 47 nilai panganku historis perlu verifikasi sumber primer; sumber garam stoikiometri; adapter V2 belum ada.
- **P2 — Medium:** metadata alergen screening awal, 2 bahan tanpa baris alergen, kontaminasi silang belum diperiksa; registry sumber tidak tertaut; metadata V2 tidak terpetakan; deskripsi/MBG/lokal lama kosong/unverified; nama latin/bagian bahan kosong; status domain belum dipetakan ke kosakata kanonik.
- **P3 — Low:** penamaan kategori berbeda dari acuan; format angka float artefak; kelengkapan dokumentasi kolom.

## 14. Rekomendasi Urutan Remediation

1. **Bekukan baseline dan putuskan dataset target:** tetapkan apakah remediasi berfokus pada DatasetV2 FINAL_UJI; dokumentasikan bahwa importer aktif masih legacy 57 menu. Jangan mencampur dua skema.
2. **P0 — Perbaiki fondasi identitas dan gizi:** tinjau 11 identitas ambigu dan duplikasi Nanas; ganti 25 nilai proksi estimasi uji dengan nilai TKPI/USDA FDC/analisis yang identitas entri dan kondisinya jelas; tetapkan pemetaan ID V2↔DB sebelum impor.
3. **P1 — Lengkapi data yang memengaruhi ranking/biaya:** verifikasi 47 nilai panganku ke sumber primer; tetapkan BDD berbasis sumber (termasuk BP0012 dan 45 BDD 100); sediakan density untuk BP0032/BP0073 atau pertahankan estimasi; kumpulkan resep/gramasi/yield/porsi terverifikasi; lakukan survei harga Kabupaten Madiun bertanggal; petakan observasi produksi dan pisahkan dari ketersediaan pasar/musim serta sediakan dataset musim.
4. **P2 — Rapikan provenance dan keamanan:** verifikasi label alergen dan kontaminasi silang; tautkan `id_sumber` dan URL/dokumen; petakan metadata V2 ke model/provenance; lengkapi deskripsi, status MBG/lokal hanya dengan bukti.
5. **P3 — Dokumentasi & format:** data dictionary kategori/kolom, normalisasi representasi angka, dokumentasi pemetaan status domain ke DataStatus.
6. **Baru setelah itu:** rancang adapter impor V2, migrasi/uji idempotensi, dan regenerasi estimasi gizi/biaya dengan data terverifikasi. Jangan memperbaiki nilai faktual sebelum sumber primer tersedia.

## 15. Bukti Dataset Tidak Berubah

- Audit ini hanya membaca file dan database; tidak ada penulisan ke dataset, DB, schema, model, engine, API, frontend, dependensi, atau konfigurasi.
- Hash file dataset/DB dihitung sebelum dan sesudah pembuatan laporan: **IDENTIK — tidak ada file dataset/database yang berubah selama audit.**
- Database development `/home/amputra/.nutrivillage/nv_demo.db` diverifikasi tidak disentuh; hash tercatat di `DATASET_INVENTORY.csv`/backlog audit ini (de3147587c61250a1160780e903286f3a93d2d0a36c3a024e56b93e24b87447f).
- Semua output ditulis hanya ke folder baru `/home/amputra/Downloads/Project Nutrivillage AI/NEW/Dokument/AUDIT_5B31_DATASET_QUALITY`.

## 16. Kesimpulan dan Status Akhir

DatasetV2 FINAL_UJI telah diinventarisasi dan diaudit read-only: 120 menu, 73 bahan, 73 komposisi gizi, 625 baris resep, 73 harga, 10 observasi lokal, 73 baris alergen, 13 referensi, serta file historis/legacy/backup. Masalah struktural, identitas, gizi, resep, harga, lokal/musiman, alergen, sumber, dan kompatibilitas importer terdokumentasi dengan lokasi file/baris/ID dan prioritas P0–P3. Tidak ada dataset, database, atau kode produksi yang diubah.

**Status akhir: LULUS DENGAN CATATAN** — audit selesai dan dapat ditelusuri; perbaikan faktual belum dilakukan dan memerlukan keputusan/verifikasi manusia serta sumber primer.

STOP setelah Stage 5B.3.1; jangan mulai Stage 5B.3.2 tanpa persetujuan eksplisit.
