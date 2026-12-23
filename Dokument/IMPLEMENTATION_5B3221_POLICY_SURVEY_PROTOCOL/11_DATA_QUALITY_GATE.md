# 11 — Gerbang Kualitas Data

Status: **DRAF — BELUM DITERAPKAN** | Kriteria ini dipakai saat verifikasi dan sebelum data dipertimbangkan tampil. Artefak terkait: `artifacts/verification_checklist.csv`

## 1. Prinsip gerbang
Observasi hanya boleh tampil (sebagai `REVIEWED` atau `VERIFIED`) bila lolos gerbang kualitas. Tidak lolos → `UNVERIFIED` (kembali) atau `REJECTED` (dengan alasan). Status `VERIFIED` membutuhkan kriteria tambahan (lihat `10_VERIFICATION_SOP.md` bagian 6).

## 2. Gerbang wajib (harus semua terpenuhi)
| Kode | Kriteria | Tidak lolos → |
|---|---|---|
| G-01 | `observation_code` unik dan format benar | Tolak/kembalikan |
| G-02 | Tanggal/waktu valid; tidak di masa depan; `observed_at` <= `survey_date` | `TANGGAL_TIDAK_VALID` |
| G-03 | `vendor_type` = `WARUNG_MAKAN` (bukan kategori lain) | Tolak (di luar lingkup) |
| G-04 | `kabupaten_kota` ∈ {KABUPATEN_MADIUN, KOTA_MADIUN}; `kecamatan` terisi | `LOKASI_TIDAK_JELAS` |
| G-05 | Lokasi dapat ditelusuri (kode/sampling/location_description/source_reference) | `LOKASI_TIDAK_JELAS` |
| G-06 | Nama menu asli terisi; kategori tepat satu dari 9; deskripsi faktual | `MENU_TIDAK_DAPAT_DIIDENTIFIKASI` |
| G-07 | Harga bulat > 0; bukan harga bahan/estimasi; sesuai bukti | `HARGA_TIDAK_JELAS` |
| G-08 | `price_unit` dan `price_condition` valid; promo/bersyarat tidak dicampur NORMAL | Tolak/kembalikan |
| G-09 | Porsi: `portion_name`/`portion_description` terisi; `portion_weight_g` NULL atau > 0 (bukan 0); metode ukur konsisten | `PORSI_TIDAK_JELAS` |
| G-10 | `item_count` NULL atau >= 1 (bukan 0) | Kembalikan |
| G-11 | Bukti ada, dapat ditelusuri, sesuai jenis/menu/harga | `BUKTI_TIDAK_SESUAI` / `SUMBER_TIDAK_DAPAT_DIVERIFIKASI` |
| G-12 | Privasi CLEAR/REDACTED; tidak ada wajah/data pribadi | `MASALAH_PRIVASI` |
| G-13 | Bukan duplikat eksak (variasi harga/porsi = observasi berbeda) | `DUPLIKASI` |
| G-14 | Tidak ada informasi kontradiktif antarbagian | `INFORMASI_KONTRADIKTIF` |
| G-15 | Wilayah efektif `MADIUN_LOCAL`; tidak ada data proxy dicampur | Tolak |
| G-16 | Verifikator berbeda dari enumerator (kecuali pengecualian tercatat, tanpa `VERIFIED`) | Kembalikan/tidak VERIFIED |

## 3. Gerbang tambahan untuk `VERIFIED`
- Semua G-01 s.d. G-16 lolos.
- Konfirmasi independen sesuai protokol (mis. persetujuan verifikator kedua atau konfirmasi ulang).
- Bukti lengkap dan konsisten; tidak ada keraguan harga/porsi.
- Pemisahan tugas terpenuhi tanpa pengecualian.

## 4. Aturan data kosong/NULL
- Field opsional boleh NULL; jangan dipaksa menjadi 0.
- `portion_weight_g` NULL tetap sah untuk observasi `REVIEWED`/`VERIFIED` selama porsi dijelaskan dan metode `TIDAK_DIUKUR`.
- `item_count` NULL sah dengan penjelasan.
- Nilai `UNKNOWN` (mis. `price_condition`) tidak boleh diubah menjadi nilai lain tanpa bukti.

## 5. Penentuan tampil
| Kondisi | Status efektif/tampilan | Tindakan |
|---|---|---|
| `UNVERIFIED` | Tidak tampil | Kembali ke pencatat |
| `REJECTED` | Tidak tampil | Simpan untuk audit |
| `REVIEWED` dan lolos gerbang dan masa berlaku | Tampil berlabel `REVIEWED` | Tampilkan tanggal, porsi, status, sumber |
| `VERIFIED` dan masa berlaku | Tampil berlabel `VERIFIED` | Tampilkan sebagai terverifikasi |
| `REVIEWED`/`VERIFIED` lewat masa berlaku DEC-01 | `EXPIRED` | Hanya riwayat berlabel; tidak sebagai harga terkini |
| Tidak ada observasi layak | `NOT_AVAILABLE` | Tampilkan "Belum tersedia" |

## 6. Statistik dan gerbang kualitas
- Pada pilot **tidak ada mean/median** (DEC-06).
- Rentang harga hanya untuk kelompok sebanding: kategori/menu, `price_unit`, `price_condition` NORMAL, porsi setara, `MADIUN_LOCAL`, status layak tampil, masih berlaku, bukan duplikat.
- Setiap tampilan kelompok menyertakan jumlah observasi dan jumlah warung; bila jumlah kecil, tampilkan observasi individual, bukan kesan populasi.
- Harga `EXPIRED` tidak diikutkan dalam rentang harga terkini.

## 7. Larangan khusus
- Jangan mengubah NULL → 0, `UNKNOWN` → `SAFE`, atau data tidak diketahui → perkiraan.
- Jangan menandai `VERIFIED` hanya karena formulir lengkap.
- Jangan menghapus baris yang ditolak atau dikoreksi.
- Jangan memakai data survei untuk mengubah SAW, gizi, biaya resep, anggaran, atau ranking.
