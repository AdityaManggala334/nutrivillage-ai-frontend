# Validasi Remediasi Alergen — Stage 5B.3.8

Tanggal: 2026-12-19T19:25:55  
Folder output: `Dokument/REMEDIATION_5B38_ALLERGEN/`

## 1. Baseline Aktual
- File alergen aktual: `/home/amputra/Downloads/Project Nutrivillage AI/NEW/DatasetV2/NutriVillage_AI_Dataset_FINAL_UJI/07_alergen_bahan.csv` — **73 baris**, 8 kolom (`id_alergen, id_bahan, alergen, status_alergen, risiko_kontaminasi_silang, sumber, status_verifikasi, catatan`).
- Snapshot byte-identik: `ALLERGEN_DATASET_SNAPSHOT.csv` → **True**; SHA256 `8fa9b8c60d30ed4c46fa7661f86840a83c92d5135f0934a14c949883db5c5f85`.
- Master bahan: 73 ID (`02_master_bahan_pangan.csv`; SHA256 `bbb9e8258348773ecebc2ae209444b2a4e668c41467973650d150237f5d5d102`).
- File sumber berisi **71 ID unik** (bukan 73): **BP0009 dan BP0010 tidak memiliki baris**; **BP0030 dan BP0044 masing-masing 2 baris** (duplikat non-identik). Rincian: 59 baris unknown = 59 ID unik + 14 baris kandidat = 12 ID unik (BP0030 dan BP0044 masing-masing 2 baris) = 73 baris / 71 ID unik.
- Status lama alergen: {'kandidat_berdasarkan_identitas_bahan': 14, 'belum_diketahui_bukan_bebas_alergen': 59}; status verifikasi lama: {'perlu_verifikasi_label_produk': 14, 'belum_terverifikasi': 59}; cross-contact lama: {'belum_diketahui': 73}.
- Tidak ada file musim/pasar/alergen tambahan di DatasetV2; pemeriksaan memakai file alergen aktual dan master aktual.

## 2. Standar Acuan
- **BPOM Peraturan 31/2018 Pasal 49–51** (diubah BPOM 20/2021) diperiksa dari PDF resmi: daftar wajib a–g (serealia gluten, telur, ikan/krustasea/moluska, kacang tanah/kedelai, susu, kacang pohon tertentu, sulfit ≥10 mg/kg SO2); kewajiban cross-contact Pasal 49(2)/51(2); pengecualian highly refined Pasal 50.
- **Codex CXS 1-1985 (amended 2026)** diperiksa dari PDF: 4.2.1.4 wajib (serealia gluten, krustasea, telur, ikan, kacang tanah, susu, sesam, kacang pohon tertentu); 4.2.1.5 tambahan nasional (termasuk seledri, kedelai, soba, lupin, mustard, kacang Brazil/makadamia/pine); 4.2.1.7 sulfit ≥10 mg/kg.
- **Perbedaan yurisdiksi dicatat**: sesam wajib di Codex 4.2.1.4 tetapi tidak di daftar BPOM; kedelai wajib di BPOM tetapi berada di 4.2.1.5 Codex; moluska ada di BPOM tetapi tidak di 4.2.1.4 Codex; kelapa dan kemiri **bukan** kacang pohon dalam kedua daftar.
- Sumber pendukung: BPOM Handbook 2024 (6.4.8), transkripsi label mie telur (Gaga, Cap 3 Ayam), transkripsi label kecap (Sedaap, Indofood), kutipan SNI bihun (UNJ) dan SNI petis udang (Undikma), InformAll krustasea. Semua dengan keterbatasan dicatat.

## 3. Hasil Klasifikasi 73 Bahan
- `ALLERGEN_73_INGREDIENT_ASSESSMENT.csv`: **73 baris unik**, semua ID master tepat satu kali, tidak ada ID baru/duplikat.
- Distribusi `allergen_status`: {'NO_KNOWN_ALLERGEN': 59, 'CONTAINS': 13, 'UNKNOWN': 1}.
- Distribusi `quality_status`: {'VERIFIED': 42, 'REVIEWED': 30, 'UNVERIFIED': 1}.
- `CONTAINS` 13 bahan: BP0005, BP0006, BP0007, BP0008, BP0011, BP0012, BP0013, BP0029, BP0030, BP0044, BP0063, BP0071, BP0072.
- `UNKNOWN` 1 bahan: BP0032 (santan olahan; komposisi tambahan belum diketahui; kelapa bukan kacang pohon BPOM/Codex).
- `NO_KNOWN_ALLERGEN` 59 bahan: **bukan jaminan bebas alergen**; `not_guaranteed_free=ya` untuk seluruh 73; cross-contact `UNKNOWN` untuk seluruh 73.
- Kualitas: VERIFIED **42**, REVIEWED **30**, UNVERIFIED **1**.

## 4. Cross-Contact
- `ALLERGEN_CROSS_CONTACT_AUDIT.csv`: **73/73** berstatus `UNKNOWN`; **0** bahan memiliki bukti spesifik `MAY_CONTAIN`/`CROSS_CONTACT_RISK`; tidak ada bukti `NO_CROSS_CONTACT_RISK` untuk bahan mana pun.
- Tidak ada label/fasilitas produk spesifik yang diverifikasi; status lama `belum_diketahui` dinormalisasi menjadi `UNKNOWN` untuk seluruh bahan.
- Pernyataan "Mungkin mengandung/Diproduksi menggunakan peralatan yang juga memproses..." (BPOM 20/2021 Pasal 51(2)) bisa ada pada produk berlabel, tetapi tidak dapat ditetapkan tanpa label merek tertentu.

## 5. BP0009, BP0010, BP0030, BP0044
- **BP0009 & BP0010** (missing): tidak ada baris di file asli; ini bukan bukti bebas alergen. Dinilai ulang: `NO_KNOWN_ALLERGEN` dalam daftar acuan BPOM/Codex (ayam/daging sapi tidak tercantum), kualitas `REVIEWED`; alergi daging/alpha-gal di luar daftar acuan dicatat; cross-contact `UNKNOWN`; baris kandidat disiapkan di companion.
- **BP0030** (2 baris): bukan duplikasi identik; klaim `kedelai` dan `gandum/gluten (tergantung produk)` dipertahankan. Penilaian tunggal: `CONTAINS kedelai`; `gandum/gluten` dan `sulfit` berstatus `UNKNOWN_PRODUCT_DEPENDENT` (label S07 Sedaap: kedelai+gandum; S08 Indofood: sulfit+kedelai+gandum → variasi antarmerek); kualitas `REVIEWED`; identitas BP0030 ambigu S32 dicatat.
- **BP0044** (2 baris): bukan duplikasi identik; klaim `gandum/gluten` dan `telur (tergantung produk)` dipertahankan. Penilaian tunggal: `CONTAINS gandum/gluten; telur`; dua transkripsi label komersial sama-sama mencantumkan terigu + tepung telur; kualitas `REVIEWED` (varian produk; cek label).
- **BP0032** (old candidate kelapa): reklasifikasi ke `UNKNOWN`/`UNVERIFIED` karena kelapa tidak tercantum sebagai kacang pohon BPOM/Codex dan santan olahan dapat mengandung bahan tambahan yang belum diketahui; bukan `CONTAINS` kelapa dan bukan `NO_KNOWN_ALLERGEN`.

## 6. Konsistensi
- `ALLERGEN_COMPONENT_EVIDENCE.csv`: 79 baris; setiap `CONTAINS`/`UNKNOWN`/`NO_KNOWN` memiliki baris komponen/evidence.
- `ALLERGEN_DUPLICATE_AND_MISSING_AUDIT.csv`: 6 isu (2 missing, 2 duplicate, 1 reclass, 1 unknown-group).
- `ALLERGEN_EVIDENCE_GAP_REGISTER.csv`: 73 bahan semua.
- `ALLERGEN_REMEDIATION_CHANGELOG.csv`: 73 baris (semua bahan), mencatat status/klaim/kualitas/cross-contact lama vs baru.
- `07_alergen_bahan_remediated.csv`: 73 baris companion (8 kolom asli dipertahankan + kolom audit); bukan pengganti file sumber; snapshot tetap byte-identik.

## 7. Integritas
- Hash seluruh file `DatasetV2/`, `Dataset/`, output Stage 5B.3.2–5B.3.7, AUDIT_5B31, dan database development identik sebelum/sesudah: **True**.
- `07_alergen_bahan.csv` SHA256 = `8fa9b8c60d30ed4c46fa7661f86840a83c92d5135f0934a14c949883db5c5f85`; snapshot byte-identik = True; master SHA256 = `bbb9e8258348773ecebc2ae209444b2a4e668c41467973650d150237f5d5d102`.
- DB `~/.nutrivillage/nv_demo.db` SHA256 = `de3147587c61250a1160780e903286f3a93d2d0a36c3a024e56b93e24b87447f`; MD5 = `b7317468cf7db8eec9ce378eace08bab`; tidak berubah.
- Tidak ada perubahan pada DatasetV2, master, gizi, resep, harga, produksi lokal, database, schema/ORM/migration, backend, API, recommender, formula SAW/Andil/GGL/biaya, frontend, dependensi, atau konfigurasi. Semua output hanya di `/home/amputra/Downloads/Project Nutrivillage AI/NEW/Dokument/REMEDIATION_5B38_ALLERGEN`.

## 8. Keterbatasan
- Tidak ada label merek/spesifikasi pemasok untuk sebagian besar bahan; status bahan olahan generik (kecap, petis, santan, susu bubuk, mie telur) tidak boleh digeneralisasi ke semua merek.
- Transkripsi label pihak ketiga (Aurodigo) bukan label resmi produsen; hanya dua-tiga merek; tanggal 2023–2024.
- Sumber SNI bihun/petis adalah kutipan akademik, bukan PDF SNI resmi.
- Cross-contact seluruhnya UNKNOWN; tidak ada data fasilitas.
- Status `NO_KNOWN_ALLERGEN` hanya berarti tidak ditemukan alergen dalam daftar acuan; bukan jaminan bebas alergen; gejala/alergi di luar daftar (mis. daging/alpha-gal, kelapa, kemiri, seledri di BPOM) tetap dicatat.
