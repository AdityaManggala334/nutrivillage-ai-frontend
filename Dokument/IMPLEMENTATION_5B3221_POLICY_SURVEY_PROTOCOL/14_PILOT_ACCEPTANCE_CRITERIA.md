# 14 — Kriteria Penerimaan Pilot

Status gerbang saat ini: **NOT_READY** | Artefak: `artifacts/pilot_acceptance_checklist.csv`

## 1. Arti gerbang
Pilot belum boleh dimulai sampai **11 kriteria** di bawah terpenuhi dan disetujui pengguna. Status `NOT_READY` berarti ada kriteria yang belum terpenuhi; stage ini mencatat status apa adanya.

## 2. Sebelas kriteria
| Kode | Kriteria | Status saat ini | Bukti yang diperlukan |
|---|---|---|---|
| K-01 | DEC-01 s.d. DEC-05 disetujui pengguna | `BELUM_TERPENUHI` | Persetujuan tertulis/terekam untuk 5 keputusan |
| K-02 | DEC-06 s.d. DEC-08 diputuskan pengguna | `BELUM_TERPENUHI` | Keputusan untuk 3 keputusan |
| K-03 | Formulir survei disetujui | `DRAF — BELUM DISETUJUI` | Versi final formulir disetujui |
| K-04 | Metode sampling disetujui | `DRAF — BELUM DISETUJUI` | Opsi pilot + jumlah sampel + aturan menu disetujui |
| K-05 | Wilayah pilot ditentukan | `SEBAGIAN` | Kabupaten/Kota sudah; daftar kecamatan/lokasi final disetujui |
| K-06 | Prosedur privasi disetujui | `BELUM_TERPENUHI` | DEC-03 disetujui, retensi & saluran koreksi final |
| K-07 | Peran pencatat dan verifikator jelas | `BELUM_TERPENUHI` | Personel ditunjuk; RBAC (DEC-05) disetujui |
| K-08 | Metode bukti ditentukan | `DRAF — BELUM DISETUJUI` | Jenis bukti, izin, penyimpanan terbatas disetujui |
| K-09 | Mekanisme penyimpanan data disepakati | `BELUM_TERPENUHI` | Rencana penyimpanan bukti & data (DEC-03/DEC-04) disetujui |
| K-10 | Data lokal dan proxy dapat dibedakan | `RANCANGAN — BELUM DIVALIDASI` | Aturan wilayah tervalidasi saat implementasi/pelatihan |
| K-11 | Tidak ada perubahan pada mesin SAW | `TERPENUHI SAAT INI` | Baseline/final hash tidak berubah |

## 3. Bukti minimum sebelum mulai
- Dokumen persetujuan untuk DEC-01 s.d. DEC-08 (atau keputusan alternatif pengguna).
- Daftar personel (kode anonim), jadwal, dan lokasi yang disetujui.
- Formulir versi final dan hasil latihan singkat (uji coba pengisian dengan contoh `SIMULASI`).
- Rencana penyimpanan bukti terbatas dan prosedur hapus sesuai retensi.
- Pernyataan bahwa harga warung `DISPLAY_ONLY` dan tidak masuk SAW/biaya resep.

## 4. Gerbang setelah pilot (usulan, bukan bagian 11 kriteria)
- Evaluasi keterisian formulir, proporsi `REJECTED`, temuan privasi, waktu per observasi, dan kejelasan panduan.
- Rekomendasi penyesuaian sebelum pilot diperluas atau implementasi.

## 5. Aturan gerbang
- Bila satu kriteria belum terpenuhi, status tetap `NOT_READY` dan pilot tidak dimulai.
- Pilot hanya boleh dimulai pada stage terpisah dengan persetujuan eksplisit.
- Perubahan lingkup (kategori penjual/menu) memerlukan pembaruan dokumen ini.
