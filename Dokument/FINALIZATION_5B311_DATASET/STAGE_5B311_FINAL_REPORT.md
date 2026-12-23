# Laporan Akhir Stage 5B.3.11 — One-Pass Dataset Remediation, Validation & Finalization

Tanggal: 2026-12-20T23:56:01  
Status akhir: **PASS_WITH_CAVEATS**  
Direktori dataset final: `DatasetV2/NutriVillage_AI_Dataset_FINAL/`  
Direktori laporan: `Dokument/FINALIZATION_5B311_DATASET/`

## Hasil utama
- Resep final: **120** menu / **625** baris komponen (kuantitas asli dipertahankan; 9 kandidat S35 tidak diterapkan karena basis porsi belum terbukti; 38 metode S35 direview S351 diterapkan).
- Bahan final: **73** (ID BP0001–BP0073; 11 ambigu dipertahankan unresolved; BP0045/BP0070 tetap dua ID).
- Komposisi gizi: **73** baris utama; **1.314** baris atribut (73 x 18 nutrien); **412** sel kosong tetap NULL; **3 VERIFIED, 26 ESTIMATED, 44 UNVERIFIED**.
- Harga: **73** baris; status **9 VERIFIED, 13 REVIEWED, 51 UNVERIFIED**; wilayah operasional **MADIUN_LOCAL 23** (22 Kabupaten + 1 Kota Madiun) dan **PROXY_JAWA_TIMUR 50**.
- Data alergen: **73** baris utama (73 ID unik) + **79** baris komponen; status **13 CONTAINS, 1 UNKNOWN (BP0032), 59 NO_KNOWN_ALLERGEN**; kualitas **42 VERIFIED, 30 REVIEWED, 1 UNVERIFIED**; **73/73 cross-contact UNKNOWN**, **73/73 not_guaranteed_free=ya**.
- Data lokal: **10** observasi produksi; **1** terpetakan (LOC010 Semangka → BP0069, 350 kuintal dari DDA 2026 Tabel 5.1.4), **9** tanpa FK paksa; **10/10 MADIUN_LOCAL**; **74** baris musiman (hanya BP0001 DISPLAY_ONLY; 72 NOT_AVAILABLE; 1 catatan).

## Jumlah perubahan dan isu
- Perubahan tercatat di `FINAL_DATASET_CHANGELOG.csv`: **98 entri**. File dataset final: **16** file (termasuk README dan arsip); file CSV final: **15**.
- Isu yang tidak dapat diselesaikan penuh (tetap berstatus/caveat): 11 identitas ambigu (BP0030, BP0034, BP0037, BP0040, BP0042, BP0046, BP0050, BP0052, BP0059, BP0062, BP0066); duplikasi Nanas BP0045/BP0070; 15 kondisi kandidat belum diverifikasi; 7 resep/9 perubahan kuantitas S35 ditahan sebagai kandidat; 412 sel gizi kosong; 51 harga UNVERIFIED; 73/73 cross-contact UNKNOWN; 1 UNKNOWN alergen BP0032; 7 identitas lokal unresolved; 9 observasi lokal tanpa FK; yield/BDD/densitas fisik belum lengkap; baseline DB development tidak sinkron dengan DatasetV2.

## Status kualitas data final
- Master: 73 unverified metadata; status_identitas jelas=62 / ambigu=11; kondisi unknown=42; kandidat kondisi S32=15; nama latin kandidat=38 (tidak diangkat verified); status gizi={'verified': 3, 'unverified': 44, 'estimated': 26}.
- Gizi per atribut (73x18): {'ELIGIBLE_FOR_CALCULATION': 53, 'NOT_AVAILABLE': 412, 'NEEDS_HUMAN_REVIEW': 657, 'DISPLAY_ESTIMATE_ONLY': 8, 'QUARANTINED': 184}.
- Harga: {'REVIEWED': 13, 'UNVERIFIED': 51, 'VERIFIED': 9}; eligibility {'DEVELOPMENT_CALCULATION': 13, 'DISPLAY_ONLY': 51, 'PRODUCTION_CALCULATION': 9}; wilayah {'MADIUN_LOCAL': 23, 'PROXY_JAWA_TIMUR': 50}.
- Resep per baris komponen: {'QUARANTINED': 600, 'DEVELOPMENT_CALCULATION': 14, 'DISPLAY_ONLY': 11}; per menu: {'QUARANTINED': 109, 'DEVELOPMENT_CALCULATION': 3, 'DISPLAY_ONLY': 8}; direct serving: 17 menu.
- Alergen: status {'NO_KNOWN_ALLERGEN': 59, 'CONTAINS': 13, 'UNKNOWN': 1}; kualitas {'VERIFIED': 42, 'REVIEWED': 30, 'UNVERIFIED': 1}; cross-contact {'UNKNOWN': 73}.
- Lokal: kualitas {'REVIEWED': 10}; pemetaan {'NO_MATCH_MASTER': 5, 'IDENTITY_UNRESOLVED': 1, 'KANDIDAT_STRONG_MATCH_WITH_CAVEAT': 1, 'KANDIDAT_DUPLIKASI_NANAS_BELUM_DIPUTUSKAN': 1, 'KANDIDAT_PARTIAL_VARIETAS': 1, 'EXACT_MATCH_REVIEWED': 1}; musiman {'DISPLAY_ONLY': 1, 'NOT_AVAILABLE': 72, 'CATATAN': 1}.
- Quarantine/restriction register: 199 entri — domain {'NUTRISI': 29, 'RESEP': 109, 'HARGA': 51, 'LOKAL': 9, 'ALERGEN': 1}; status {'QUARANTINED': 138, 'DISPLAY_ONLY': 51, 'TIDAK_DIPETAKAN_KE_BAHAN': 9, 'UNKNOWN': 1}.

## Kelayakan penggunaan untuk kalkulasi
- **PRODUCTION_CALCULATION**: hanya 9 harga VERIFIED + MADIUN_LOCAL yang memenuhi aturan; 53 atribut nutrisi ELIGIBLE_FOR_CALCULATION (dengan catatan BDD/yield). Tidak ada resep yang layak PRODUCTION_CALCULATION karena yield/BDD/porsi belum lengkap.
- **DEVELOPMENT_CALCULATION**: 13 harga REVIEWED + MADIUN_LOCAL; 3 menu B_siap_dengan_catatan (komponen barisnya DEVELOPMENT_CALCULATION); data uji pengembangan dengan label kualitas.
- **DISPLAY_ONLY**: 51 harga UNVERIFIED; 1 musiman BP0001; 8 atribut gizi DISPLAY_ESTIMATE_ONLY; 8 menu C_draft_rekonstruksi; arsip 09/10/11 deprecated.
- **QUARANTINED**: 29 bahan karantina gizi (184 atribut QUARANTINED) dan 109 menu D_karantina (termasuk 7 resep NHR); tidak untuk kalkulasi/rekomendasi aktif.
- **NOT_AVAILABLE**: 412 sel nutrien kosong; 72 musiman; data lokal unresolved tidak dipaksa.

## Kebijakan Madiun dan batasan
- **MADIUN_LOCAL** = Kabupaten Madiun + Kota Madiun: 23 harga (22 Kabupaten + BP0066 Kota Madiun) dan 10 observasi lokal; provenance administratif asli (`wilayah`) tetap dipertahankan.
- **PROXY_JAWA_TIMUR**: 50 harga; bukan harga lokal aktual; hanya pembanding/display.
- NO_KNOWN_ALLERGEN bukan jaminan bebas alergen; cross-contact 73/73 UNKNOWN; BP0032 UNKNOWN; jangan menulis NO_CROSS_CONTACT_RISK tanpa bukti.
- Produksi, pasar, dan musim dipisah; data tahunan tidak dianggap musim; jangan memakai 09/10/11 arsip untuk kalkulasi aktif.
- Tidak ada perubahan algoritma/SAW/Andil/GGL/biaya/recommender/API/frontend/backend/schema/ORM/migration/importer/database. Dataset final adalah paket data baru; integrasi DB tetap tahap terpisah.

## Validasi dan integritas
- Semua validasi struktur/FK/nutrisi/resep/harga/alergen/lokal/konsistensi tercatat di `Dokument/FINALIZATION_5B311_DATASET/`; hasil: **PASS_WITH_CAVEATS**, bukan klaim validasi ilmiah penuh.
- Hash input sumber sebelum vs sesudah: **identik=True**; tidak ada perubahan pada DatasetV2 UJI, companion, snapshot, source code, atau schema/migration.
- Database: tidak ditulis oleh stage ini; hash DB saat pemeriksaan akhir `6cf218ce8e05487b0647fde056abf6d0d9e748fc1a74f0eaf7083cbe49da7063` (712704 byte; mtime `2026-12-20T23:32:32.743565`); DB development sebelumnya sudah berbeda dan dapat berubah karena runtime aplikasi (lihat laporan GATE/S39).
- Manifest SHA256 seluruh file final + laporan ada di `FINAL_DATASET_HASH_MANIFEST.csv`; file manifest tidak dapat memuat hash dirinya sendiri.

## Rekomendasi penggunaan
1. Gunakan dataset final untuk pengembangan dengan membaca kolom status/eligibility; jangan menyajikan estimasi/unverified sebagai final.
2. Lakukan pengukuran/verifikasi lanjutan untuk yield/BDD/densitas, 7 resep NHR, 11 identitas ambigu, 51 harga, 73 cross-contact, dan baseline DB sebelum integrasi produksi.
3. Integrasi database harus melalui tahap terpisah dengan backup, persetujuan, dan pemetaan ID BP0001–BP0073 ke skema aplikasi; jangan mengimpor sekarang.

## Daftar 17 file laporan
1. `FINAL_DATASET_SUMMARY.md`
2. `FINAL_DATASET_FILE_INVENTORY.csv`
3. `FINAL_DATASET_CHANGELOG.csv`
4. `FINAL_DATASET_PROVENANCE_REPORT.csv`
5. `FINAL_DATASET_QUALITY_STATUS.csv`
6. `FINAL_DATASET_CALCULATION_ELIGIBILITY.csv`
7. `FINAL_DATASET_QUARANTINE_REGISTER.csv`
8. `FINAL_DATASET_ID_INTEGRITY.csv`
9. `FINAL_DATASET_FOREIGN_KEY_VALIDATION.csv`
10. `FINAL_DATASET_NUTRITION_VALIDATION.csv`
11. `FINAL_DATASET_RECIPE_VALIDATION.csv`
12. `FINAL_DATASET_PRICE_VALIDATION.csv`
13. `FINAL_DATASET_ALLERGEN_VALIDATION.csv`
14. `FINAL_DATASET_LOCALITY_VALIDATION.csv`
15. `FINAL_DATASET_CROSS_CONSISTENCY_VALIDATION.csv`
16. `FINAL_DATASET_HASH_MANIFEST.csv`
17. `STAGE_5B311_FINAL_REPORT.md`

**STOP — Stage 5B.3.11 selesai. Dataset final tersedia; tidak ada integrasi database, tidak ada perubahan sistem aplikasi, dan tidak ada Git commit.**
