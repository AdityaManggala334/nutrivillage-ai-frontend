# Laporan Akhir Stage 5B.3.8 — Allergen Data Discovery & Evidence-Based Remediation

Tanggal: 2026-12-19T19:25:55  
Folder output: `Dokument/REMEDIATION_5B38_ALLERGEN/`  
Status: **LULUS DENGAN CATATAN**

## Ringkasan
Seluruh **73 bahan master** diaudit tepat satu kali. File alergen aktual berisi **73 baris untuk 71 ID unik**: **BP0009 dan BP0010 tidak memiliki baris**, **BP0030 dan BP0044 memiliki 2 baris non-identik**. Berdasarkan daftar resmi BPOM (Peraturan 31/2018 Pasal 49, diubah 20/2021) dan Codex CXS 1-1985 (amended 2026), ditambah bukti label/SNI/ilmiah pendukung: **13 bahan `CONTAINS`**, **1 bahan `UNKNOWN` (BP0032)**, **59 bahan `NO_KNOWN_ALLERGEN`**; kualitas **42 `VERIFIED`**, **30 `REVIEWED`**, **1 `UNVERIFIED`**. Semua 73 bahan memiliki **cross-contact `UNKNOWN`**; tidak ada klaim bebas alergen atau bebas kontaminasi silang.

## 1. Berapa bahan yang memiliki alergen terkonfirmasi?
**13 bahan `CONTAINS`**:
- BP0005 Tepung terigu — gandum/gluten (`VERIFIED`)
- BP0006 Tempe kedelai murni — kedelai (`VERIFIED`)
- BP0007 Tahu — kedelai (`VERIFIED`)
- BP0008 Telur ayam ras — telur (`VERIFIED`)
- BP0011 Ikan mas — ikan (`VERIFIED`)
- BP0012 Ikan teri — ikan (`REVIEWED`; kondisi/jenis belum penuh)
- BP0013 Kacang tanah — kacang tanah (`VERIFIED`)
- BP0029 Petis udang pasta — krustasea/udang (`REVIEWED`; kemungkinan pengisi gandum dan ikan perlu label)
- BP0030 Kecap — kedelai (`REVIEWED`; gandum dan sulfit `UNKNOWN_PRODUCT_DEPENDENT`, variasi antarmerek)
- BP0044 Mie telur — gandum/gluten + telur (`REVIEWED`; dua label komersial mendukung, varian perlu label)
- BP0063 Seledri — seledri/celery (`REVIEWED`; alergen Codex 4.2.1.5 / di luar daftar wajib BPOM)
- BP0071 Susu sapi — susu (`VERIFIED`)
- BP0072 Susu bubuk — susu (`REVIEWED`; bahan tambahan belum diverifikasi)

Tidak ada `MAY_CONTAIN` atau `CROSS_CONTACT_RISK` berbasis bukti spesifik (0 bahan); semua cross-contact tetap `UNKNOWN` (lihat bagian 4).

## 2. Berapa bahan yang tidak memiliki alergen teridentifikasi berdasarkan bukti?
**59 bahan `NO_KNOWN_ALLERGEN`**: BP0001, BP0002, BP0003, BP0004, BP0009, BP0010, BP0014, BP0015, BP0016, BP0017, BP0018, BP0019, BP0020, BP0021, BP0022, BP0023, BP0024, BP0025, BP0026, BP0027, BP0028, BP0031, BP0033, BP0034, BP0035, BP0036, BP0037, BP0038, BP0039, BP0040, BP0041, BP0042, BP0043, BP0045, BP0046, BP0047, BP0048, BP0049, BP0050, BP0051, BP0052, BP0053, BP0054, BP0055, BP0056, BP0057, BP0058, BP0059, BP0060, BP0061, BP0062, BP0064, BP0065, BP0066, BP0067, BP0068, BP0069, BP0070, BP0073.
- Dasar: tidak ditemukan dalam daftar alergen wajib BPOM Pasal 49(3) dan Codex 4.2.1.4 untuk identitas bahan; 35 di antaranya `VERIFIED` (bahan tunggal dengan identitas jelas) dan 24 `REVIEWED` (identitas ambigu/olahan/duplikat).
- **Penting:** `NO_KNOWN_ALLERGEN` bukan jaminan bebas alergen. Semua 59 tetap `not_guaranteed_free=ya`, cross-contact `UNKNOWN`, dan memerlukan verifikasi label.
- `NO_KNOWN_ALLERGEN` VERIFIED: BP0001, BP0014, BP0015, BP0016, BP0017, BP0018, BP0019, BP0020, BP0021, BP0022, BP0023, BP0024, BP0025, BP0026, BP0027, BP0035, BP0036, BP0038, BP0039, BP0041, BP0043, BP0047, BP0048, BP0049, BP0051, BP0053, BP0054, BP0055, BP0058, BP0061, BP0064, BP0065, BP0067, BP0068, BP0069.

## 3. Berapa bahan yang masih UNKNOWN?
**1 bahan `UNKNOWN`**: **BP0032 Santan dengan air** (`quality UNVERIFIED`). Alasan: kelapa bukan kacang pohon dalam daftar BPOM/Codex; tetapi santan adalah produk olahan yang dapat mengandung bahan tambahan/emulsifier/sulfit yang belum diverifikasi; old candidate `kelapa` direklasifikasi, bukan dipertahankan sebagai CONTAINS kelapa dan bukan dinyatakan bebas.
Catatan: 23 bahan `NO_KNOWN_ALLERGEN` berstatus `REVIEWED` (identitas ambigu/olahan/duplikat) — bukan UNKNOWN kandungan, tetapi kualitas bukti terbatas.

## 4. Berapa bahan dengan risiko kontaminasi silang yang diketahui?
**0 bahan** memiliki bukti spesifik `CROSS_CONTACT_RISK` atau `MAY_CONTAIN` yang terverifikasi; **73/73 bahan** berstatus **`UNKNOWN`** untuk kontaminasi silang. Tidak ada bahan yang diberi `NO_CROSS_CONTACT_RISK`. Dasar: tidak ada label merek/pernyataan fasilitas pemasok yang diverifikasi untuk bahan generik; BPOM 20/2021 Pasal 49(2)/51(2) mewajibkan pernyataan bila sarana produksi sama, tetapi informasi tersebut hanya ada di label produk spesifik. Rekomendasi: audit label/pemasok.

## 5. Bagaimana penyelesaian BP0009 dan BP0010?
- Keduanya **tidak memiliki baris** di `07_alergen_bahan.csv` (fraktur data: 71 ID unik dari 73 master; 59 unknown + 14 kandidat = 71 ID). Ini bukan bukti bebas alergen.
- Dinilai baru: **BP0009 Ayam, daging** dan **BP0010 Sapi, daging, kurus** → `NO_KNOWN_ALLERGEN` dalam daftar acuan BPOM/Codex (unggas/daging sapi tidak tercantum), `quality REVIEWED`; alergi daging/alpha-gal (di luar daftar acuan) dicatat; cross-contact `UNKNOWN`; `not_guaranteed_free=ya`.
- Baris kandidat baru disiapkan di `07_alergen_bahan_remediated.csv` (companion) dan audit rinci di `ALLERGEN_DUPLICATE_AND_MISSING_AUDIT.csv`; file asli tidak diubah.

## 6. Bagaimana penyelesaian duplikasi BP0030 dan BP0044?
- **BP0030 Kecap**: 2 baris (`kedelai`; `gandum/gluten (tergantung produk)`) — **bukan duplikasi identik**, melainkan dua klaim alergen berbeda. Keduanya dipertahankan sebagai komponen dalam satu penilaian: `CONTAINS kedelai`; `gandum/gluten` dan `sulfit` berstatus `UNKNOWN_PRODUCT_DEPENDENT` karena variasi antarmerek (S07 Sedaap: kedelai+gandum; S08 Indofood: sulfit+kedelai+gandum); `quality REVIEWED`; identitas BP0030 ambigu S32 dicatat.
- **BP0044 Mie telur**: 2 baris (`gandum/gluten`; `telur (tergantung produk)`) — **bukan duplikasi identik**. Keduanya dipertahankan: `CONTAINS gandum/gluten` dan `CONTAINS telur`; dua transkripsi label komersial (Gaga Mie Telor A1; Mi Telur Cap 3 Ayam) sama-sama mencantumkan tepung terigu dan tepung telur; `quality REVIEWED` karena varian produk perlu label.
- Tidak ada informasi yang dihapus; rincian di `ALLERGEN_DUPLICATE_AND_MISSING_AUDIT.csv`.

## 7. Sumber apa yang digunakan dan seberapa kuat?
- **Standar resmi primer:** BPOM Peraturan 31/2018 Pasal 49–51 (PDF 627.263 byte, 69.603 karakter) dan perubahan 20/2021 (PDF 248.959 byte, 41.757 karakter): daftar wajib a–g, cross-contact, pengecualian highly refined. **Codex CXS 1-1985 amended 2026** (PDF 474.040 byte, 56.509 karakter): 4.2.1.4 wajib, 4.2.1.5 opsional/nasional, 4.2.1.7 sulfit. **BPOM Handbook 2024** 6.4.8 (PDF 4.480.029 byte, 77.903 karakter).
- **Sumber pendukung:** transkripsi label pihak ketiga Aurodigo untuk Gaga Mie Telor A1 dan Mi Telur Cap 3 Ayam (mie telur: tepung terigu + tepung telur), Sedaap Kecap Manis Spesial (kedelai + gandum), Indofood Kecap Manis (sulfit + kedelai + gandum); kutipan SNI 01-2975-2006 bihun (tepung beras bahan utama) dan SNI 2718.1:2013 petis udang (bahan baku udang) melalui publikasi akademik; InformAll University of Manchester untuk alergi krustasea.
- **Sumber lemah:** BPOM Pedoman 2023 (S05) dan artikel SNI kecap (S13) hanya snippet, tidak dipakai sebagai dasar tunggal. Transkripsi label bukan label resmi produsen, hanya 2–3 merek, tanggal 2023–2024, tidak boleh digeneralisasi ke semua merek.

## 8. Apa saja gap yang belum dapat diselesaikan?
- **Cross-contact seluruh 73 bahan UNKNOWN**: tidak ada data fasilitas/label peringatan per bahan.
- **Komposisi olahan generik**: BP0032 santan (UNKNOWN), BP0030 kecap (gandum/sulfit produk-dependent), BP0029 petis (pengisi gandum/ikan), BP0044 mie telur (varian), BP0072 susu bubuk (bahan tambahan) → perlu label merek aktual.
- **Identitas ambigu S32 (11 ID)** belum diputuskan: BP0030, BP0034, BP0037, BP0040, BP0042, BP0046, BP0050, BP0052, BP0059, BP0062, BP0066; duplikasi Nanas BP0045/BP0070 belum diputuskan.
- **Jurisdiksi**: seledri BP0063 adalah alergen Codex 4.2.1.5/EU tetapi bukan daftar wajib BPOM; sesam wajib Codex tetapi tidak ada bahan sesam di dataset; kebijakan label yang dipakai perlu ditetapkan.
- **Status baris asli**: BP0009/BP0010 belum memiliki baris di file sumber; duplikat BP0030/BP0044 belum dinormalisasi di file sumber (stage ini tidak mengubah file asli).
- Seluruh 59 `NO_KNOWN_ALLERGEN` bukan jaminan bebas alergen; alergi di luar daftar acuan (daging/alpha-gal, kelapa, kemiri, dll.) tidak tercakup daftar.
- Daftar lengkap gap per bahan di `ALLERGEN_EVIDENCE_GAP_REGISTER.csv` (73 baris).

## 9. Apakah seluruh file dan database tetap identik?
**Ya.** Hash seluruh file `DatasetV2/`, `Dataset/`, output Stage 5B.3.2–5B.3.7, AUDIT_5B31, dan database development identik sebelum/sesudah: **True**. `07_alergen_bahan.csv` SHA256 `8fa9b8c60d30ed4c46fa7661f86840a83c92d5135f0934a14c949883db5c5f85`; snapshot byte-identik True; master `02_master_bahan_pangan.csv` SHA256 `bbb9e8258348773ecebc2ae209444b2a4e668c41467973650d150237f5d5d102`; DB SHA256 `de3147587c61250a1160780e903286f3a93d2d0a36c3a024e56b93e24b87447f`, MD5 `b7317468cf7db8eec9ce378eace08bab`. Tidak ada perubahan pada dataset, database, schema/ORM/migration, backend, API, recommender, formula biaya/SAW/Andil/GGL, frontend, dependensi, atau konfigurasi.

## 10. Rekomendasi tahap berikutnya
1. Tetapkan kebijakan yurisdiksi label: BPOM (daftar a–g) vs Codex 2026 (sesam wajib; kedelai di 4.2.1.5) vs EU/pasar ekspor (14 alergen termasuk seledri); dokumentasikan di skema/aturan produk.
2. Lengkapi baris alergen BP0009/BP0010 di file sumber (setelah review manusia) dan normalisasi BP0030/BP0044 menjadi satu baris per bahan dengan komponen alergen terpisah; jangan kehilangan klaim.
3. Verifikasi label merek aktual untuk bahan olahan generik (kecap, petis udang, santan, mie telur, susu bubuk, tepung, bihun) dan peringatan "mungkin mengandung"/fasilitas bersama; isi cross-contact hanya berdasarkan bukti.
4. Selesaikan identitas ambigu 11 ID S32 dan duplikasi Nanas BP0045/BP0070; selesaikan status bahan karantina gizi 5B.3.3.
5. Jangan mengintegrasikan ke database sebelum review manusia dan persetujuan; stage ini hanya audit/rekomendasi.

## Lampiran: file output
1. `ALLERGEN_SOURCE_DISCOVERY.csv`
2. `ALLERGEN_SOURCE_VERIFICATION.csv`
3. `ALLERGEN_REFERENCE_STANDARD_AUDIT.csv`
4. `ALLERGEN_73_INGREDIENT_ASSESSMENT.csv`
5. `ALLERGEN_COMPONENT_EVIDENCE.csv`
6. `ALLERGEN_CROSS_CONTACT_AUDIT.csv`
7. `ALLERGEN_DUPLICATE_AND_MISSING_AUDIT.csv`
8. `ALLERGEN_EVIDENCE_GAP_REGISTER.csv`
9. `ALLERGEN_REMEDIATION_CHANGELOG.csv`
10. `ALLERGEN_SOURCE_BIBLIOGRAPHY.md`
11. `ALLERGEN_SOURCE_BIBLIOGRAPHY.csv`
12. `ALLERGEN_DATASET_SNAPSHOT.csv`
13. `ALLERGEN_REMEDIATION_VALIDATION.md`
14. `ALLERGEN_REMEDIATION_FINAL_REPORT.md`
(tambahan) `07_alergen_bahan_remediated.csv`

**STOP — Stage 5B.3.8 selesai. Tidak memulai Stage 5B.3.9 dan tidak mengintegrasikan hasil ke database.**
