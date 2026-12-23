# Remediation Dependency Map — Stage 5B.3.10

Dokumen ini hanya memetakan urutan dan dependensi. **Tidak ada remediasi aktual yang dijalankan; semua keputusan PENDING_HUMAN_DECISION.**

## 1. Prinsip urutan

1. **Master & identitas lebih dulu**: versi master kanonik (HD-MST-001), 11 ID ambigu (HD-ID-001..011), duplikasi Nanas (HD-NANAS-001), 15 kondisi (HD-COND-001..015) harus diputuskan sebelum data turunan dianggap final.
2. **Kebijakan domain** (gizi, alergen, satuan/BDD/yield, harga/wilayah, lokal) harus disetujui manusia sebelum angka/status diubah.
3. **Bukti fisik dan sumber primer** dikumpulkan sebelum remediasi aktual; data yang belum memiliki bukti tetap NULL/UNKNOWN/QUARANTINED, bukan nol/asumsi.
4. **Baseline DB** (HD-DB-001) harus ditetapkan dan penulisan DB dibekukan sebelum rencana integrasi/importer disusun.

## 2. Dependensi utama (DAG)

```mermaid
flowchart TD
  M[HD-MST-001 Master kanonik] --> ID[HD-ID 11 identitas + HD-NANAS + HD-COND 15 kondisi]
  ID --> NUT[HD-NUT-001/002/003 gizi & NULL]
  ID --> ALG[HD-ALG-001/002/003/004 alergen & 09]
  ID --> PRI[HD-PRICE-001/002 harga & wilayah]
  ID --> LOC[HD-LOC-001..012 FK & bukti lokal]
  ID --> UNIT[HD-UNIT-001..006 satuan/BDD/yield]
  UNIT --> RCP[HD-RCP-001..007 review 7 resep NHR]
  NUT --> CALC[Regenerasi estimasi gizi/resep setelah gate]
  UNIT --> CALC
  RCP --> CALC
  PRI --> COST[Perhitungan biaya/resep setelah gate]
  UNIT --> COST
  RCP --> COST
  LOC --> LOCALREC[Penilaian/rekomendasi pangan lokal]
  ALG --> MENU[Keamanan/tag alergen menu]
  M --> DB[HD-DB-001 baseline DB]
  DB --> INT[Perencanaan integrasi/importer setelah gate]
  CALC --> INT
  COST --> INT
  LOCALREC --> INT
  MENU --> INT
```

## 3. Urutan kerja yang direkomendasikan (belum dijalankan)

| Fase | Tindakan | Input wajib | Dependensi / tidak boleh mulai sebelum | Output izin yang dibutuhkan |
|---|---|---|---|---|
| 0 | Tetapkan baseline DB, bekukan penulisan, pilih master kanonik | HD-DB-001; HD-MST-001; forensic DB | Tidak ada | Keputusan manusia + backup resmi |
| 1 | Putuskan 11 ID ambigu, Nanas, 15 kondisi | HD-ID; HD-NANAS; HD-COND; S32-S39 | Fase 0 master ID | Keputusan per ID + sumber primer |
| 2 | Setujui kebijakan alergen & struktur; selesaikan P0 | HD-ALG-001..004; ANO-001..003 | Fase 1 identitas/kondisi; keputusan schema/importer | Review manusia; label/fasilitas; izin schema/importer terpisah |
| 3 | Kumpulkan pengukuran/sumber: densitas, BDD, berat kotor/bersih, yield/porsi, minyak; setujui kebijakan unit/BDD | HD-UNIT-001..006; URE-001..009 | Fase 1 identity/kondisi | Dokumen resmi, pengukuran fisik, keputusan manusia |
| 4 | Review 7 resep/9 perubahan NHR; putuskan kandidat | HD-RCP-001..007; RHR 9 baris | Fase 1 + fase 3 unit/BDD/yield | Persetujuan manusia per resep |
| 5 | Setujui gizi/NULL, harga/wilayah, bukti lokal | HD-NUT-001..003; HD-PRICE-001..002; HD-LOC-001..012 | Fase 1; fase 2/3 untuk kalkulasi | Policy approval + survei/sumber |
| 6 | Remediasi aktual & regenerasi (stage terpisah berizin) | Semua keputusan APPROVED; bukti lengkap | Fase 0–5 selesai | Hanya setelah persetujuan eksplisit; bukan stage ini |
| 7 | Perencanaan integrasi/importer & validasi ulang | Baseline DB + master kanonik + data siap | Fase 0–6 | Persetujuan integrasi terpisah |

## 4. Dependensi per isu P0/P1

| Isu | Keputusan wajib | Dependensi | Tidak boleh dimulai sebelum |
|---|---|---|---|
| ANO-001/002 (alergen ganda/hilang) | HD-ALG-001; HD-ALG-002 | Struktur alergen + label/fasilitas + izin schema/importer | Keputusan model + review manusia; jangan dedupe/Lengkapi tanpa izin |
| ANO-003 (09 tag alergi) | HD-ALG-003 | 04 resep + S38 + struktur alergen stabil | Keputusan disposisi 09; regenerasi bukan di stage ini |
| ANO-004 (BP0033 satuan) | HD-UNIT-001 | Identitas/definisi BP0033 + sumber satuan | Keputusan satuan; validasi 77 baris |
| ANO-006/007/008 (density/BDD/yield) | HD-UNIT-002..006 | Identitas/kondisi + pengukuran/sumber | Keputusan + bukti fisik/dokumen |
| ANO-013 (7 resep NHR) | HD-RCP-001..007 | Unit/BDD/yield + basis porsi + S351 | Keputusan manusia per resep |
| ANO-009/017 (harga) | HD-PRICE-001; HD-PRICE-002 | Identitas/varian + survei harga + wilayah | Gate status/wilayah disetujui |
| ANO-010/011/012 (identitas/Nanas/kondisi) | HD-ID; HD-NANAS; HD-COND | Master kanonik + bukti primer/label | Fase 0 + keputusan per item |
| ANO-014/016 (gizi/NULL) | HD-NUT-001; HD-NUT-002 | Identitas/kondisi + status S33 + sumber primer | Keputusan policy gizi |
| ANO-005/018/019 (lokal) | HD-LOC-001..012 | Identitas + bukti BPS/Dinas + 09 | Keputusan FK/bukti lokal |
| ANO-015 (cross-contact) | HD-ALG-004 | Struktur alergen + label/fasilitas | Keputusan policy; 73 UNKNOWN sampai bukti |
| ANO-033 (DB drift) | HD-DB-001 | Forensik read-only + baseline | Baseline resmi + freeze writes sebelum integrasi |

## 5. Hard stop sebelum remediasi aktual

- Jangan mengubah file asli/companion/database/schema/importer/recommender pada Stage 5B.3.10.
- Jangan memulai remediasi aktual atau integrasi sebelum seluruh P0/P1 memiliki keputusan manusia dan bukti yang disetujui.
- Jangan memakai angka/status yang belum disetujui sebagai final; pertahankan NULL/UNKNOWN/QUARANTINED.
