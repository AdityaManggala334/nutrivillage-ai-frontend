# Dataset Final NutriVillage AI — 5B.3.11

Tanggal finalisasi: 2026-12-20T23:56:01  
Status: **PASS_WITH_CAVEATS** — dapat digunakan untuk pengembangan dengan batasan yang terdokumentasi. Bukan klaim validasi ilmiah penuh; nilai yang belum terverifikasi tetap berstatus atau dikarantina.

## Struktur file
| File | Isi | Kunci/relasi |
|---|---|---|
| `01_master_hidangan.csv` | 120 hidangan + status kualitas resep S351, eligibility, kategori direct serving | PK `id_hidangan` |
| `02_master_bahan_pangan.csv` | 73 bahan kanonik hybrid (ID asli BP0001–BP0073) + metadata kandidat/status | PK `id_bahan`; semua FK bahan merujuk ke sini |
| `03_komposisi_gizi.csv` | 73 komposisi (47 kolom asli + status/eligibility/karantina) | PK `id_bahan`; nilai tidak diubah |
| `03b_status_nutrisi_per_atribut.csv` | 1.314 baris (73 × 18 nutrien) berisi status/eligibility/NULL per atribut | FK `id_bahan` |
| `04_resep_bahan.csv` | 625 komponen, 120 resep; kuantitas asli dipertahankan; 38 metode dari sumber S35 direview S351 | komposit `id_resep`+`id_bahan`; FK `id_hidangan`, `id_bahan` |
| `04b_resep_kandidat_perubahan.csv` | 9 kandidat perubahan kuantitas S35 yang TIDAK diterapkan (basis porsi belum terbukti) | referensi `id_resep`+`id_bahan` |
| `04c_katalog_hidangan_final.csv` | katalog 120 hidangan dengan status resep/eligibility/direct serving | PK `id_hidangan` |
| `05_harga_bahan.csv` | 73 harga S36 + wilayah operasional, basis, eligibility | PK `id_bahan` |
| `06_ketersediaan_bahan_lokal.csv` | 10 observasi produksi lokal BPS 2025 + kandidat/status pemetaan; hanya LOC010 terpetakan | PK `id_observasi`; FK `id_bahan` opsional |
| `06b_ketersediaan_musiman.csv` | bukti musiman S37 (74 baris) dipisah dari produksi/pasar | FK `id_bahan` opsional |
| `07_alergen_bahan.csv` | 73 alergen (satu baris/ID, multi-komponen di kolom komponen_alergen) | PK `id_bahan`; cross-contact UNKNOWN 73/73 |
| `07b_alergen_komponen.csv` | 79 baris bukti komponen alergen (multi-alergen) | FK `id_bahan` |
| `08_referensi_sumber_data.csv` | 13 referensi sumber | PK `id_sumber` |
| `arsip/09-11_*_DEPRECATED.csv` | arsip historis/estimasi uji, tidak untuk kalkulasi aktif | tidak aktif |

## Keputusan final utama
- **Master kanonik = hybrid MST-C03**: ID asli BP0001–BP0073 dipertahankan; konten inti master asli dipertahankan; kandidat nama latin (38) dan kondisi (15) S32 hanya ditempatkan di kolom kandidat berlabel `KANDIDAT_UNVERIFIED`, tidak diangkat menjadi verified. BP0070 dinamai `Nanas, segar` untuk tampilan tanpa merge ID. Duplikasi BP0045/BP0070 tetap unresolved.
- **BP0033 satuan_dasar = g** (REVIEWED): konsisten dengan 77 baris resep g, harga per kg, gizi per 100 g.
- **Gizi**: nilai tidak diubah/diimputasi. 3 VERIFIED, 26 ESTIMATED, 44 UNVERIFIED; `03b` memuat eligibility per atribut; 412 sel kosong tetap NULL; 29 bahan karantina S33.
- **Resep**: kuantitas asli dipertahankan; 9 kandidat perubahan S35 tidak diterapkan (basis 1 porsi belum terbukti); 38 metode dari sumber S35 diterapkan dengan status review S351. 3 hidangan B, 8 C, 109 D; tidak ada resep PRODUCTION_CALCULATION karena yield/BDD belum lengkap.
- **Harga**: S36 diadopsi; klasifikasi `MADIUN_LOCAL` = Kabupaten Madiun + Kota Madiun (23 harga), `PROXY_JAWA_TIMUR` = 50 harga; status bukti tidak dinaikkan; 51 UNVERIFIED = `DISPLAY_ONLY`.
- **Lokal**: wilayah operasional `MADIUN_LOCAL`; 10 observasi tetap tanpa FK paksa kecuali LOC010 (Semangka, BP0069, nilai 350 kuintal dari DDA 2026 Tabel 5.1.4). Produksi, pasar, musim tetap dipisah.
- **Alergen**: adopsi S38; 13 CONTAINS, 1 UNKNOWN (BP0032), 59 NO_KNOWN_ALLERGEN; 73/73 cross-contact UNKNOWN; `not_guaranteed_free=ya`; multi-alergen BP0030/BP0044 dipertahankan di kolom komponen dan tabel 07b.
- **Arsip**: 09 historis dan 10/11 estimasi uji ditandai deprecated, tidak menjadi sumber aktif; file asli di `_FINAL_UJI` tidak diubah.

## Satuan dan status
- Satuan nutrisi per 100 g bagian dapat dimakan (2 bahan volume per 100 ml: BP0032, BP0073; garam stoikiometri).
- BDD persen; NULL tidak boleh diubah menjadi 0.
- Status kualitas: VERIFIED, REVIEWED, ESTIMATED, UNVERIFIED, UNKNOWN, NOT_AVAILABLE.
- Eligibility: PRODUCTION_CALCULATION hanya untuk data yang memenuhi bukti; DEVELOPMENT_CALCULATION untuk pengujian; DISPLAY_ONLY perlu label; QUARANTINED tidak untuk kalkulasi/rekomendasi aktif; NOT_AVAILABLE data tidak tersedia.
- Kolom `status_kualitas*`, `eligibility*`, `karantina_5b33`, `wilayah_operasional`, `cross_contact_status`, `not_guaranteed_free` harus dibaca sebelum memakai data.

## Batasan penggunaan
Jangan mengklaim seluruh bahan bebas alergen; jangan menganggap NO_KNOWN_ALLERGEN sebagai bebas; jangan menganggap harga UNVERIFIED sebagai harga aktual terverifikasi; jangan memakai 09/10/11 arsip untuk kalkulasi aktif; jangan mengubah atau menganggap kandidat S32 sebagai verified. Untuk integrasi database diperlukan tahap terpisah dengan backup dan persetujuan; stage ini tidak menulis DB.
