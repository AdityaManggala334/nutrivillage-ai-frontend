# 07 — Data Eligibility and Safety Gate

Tanggal: 2026-12-21T00:16:42

## Prinsip
Backend adalah sumber kebenaran gate; frontend hanya menampilkan. Data final tetap boleh disimpan dengan status `UNKNOWN/ESTIMATED/UNVERIFIED/QUARANTINED/NOT_AVAILABLE`, tetapi **tidak boleh** masuk kalkulasi/rekomendasi aktif tanpa eligibility yang sesuai. Tidak ada coercion NULL→0 atau estimasi→VERIFIED.

## Status final yang harus dipertahankan
| Domain | Status/eligibility final | Aturan gate |
|---|---|---|
| Bahan | `identitas` jelas/ambigu; `canonical_decision`; `eligibility_master` | ID ambigu/duplikat (11 + BP0045/70) tidak otomatis dianggap identitas final; tampilkan caveat; jangan merge. |
| Nutrisi | `03b`: {'ELIGIBLE_FOR_CALCULATION': 53, 'NOT_AVAILABLE': 412, 'NEEDS_HUMAN_REVIEW': 657, 'DISPLAY_ESTIMATE_ONLY': 8, 'QUARANTINED': 184} | Hanya `ELIGIBLE_FOR_CALCULATION` untuk kalkulasi; `DISPLAY_ESTIMATE_ONLY` hanya tampilan berlabel; `QUARANTINED` ditolak; `NOT_AVAILABLE` = NULL; `NEEDS_HUMAN_REVIEW` tidak final. |
| Resep | Status S351 B/C/D; menu eligibility {'QUARANTINED': 109, 'DEVELOPMENT_CALCULATION': 3, 'DISPLAY_ONLY': 8} | B=DEVELOPMENT_CALCULATION; C=DISPLAY_ONLY; D=QUARANTINED. Tidak ada resep PRODUCTION_CALCULATION karena yield/BDD/porsi belum lengkap. Direct serving (17) bukan resep biasa. |
| Harga | Status {'REVIEWED': 13, 'UNVERIFIED': 51, 'VERIFIED': 9}; eligibility {'DEVELOPMENT_CALCULATION': 13, 'DISPLAY_ONLY': 51, 'PRODUCTION_CALCULATION': 9}; wilayah {'MADIUN_LOCAL': 23, 'PROXY_JAWA_TIMUR': 50} | PRODUCTION_CALCULATION hanya VERIFIED+MADIUN_LOCAL; DEVELOPMENT_CALCULATION REVIEWED dengan catatan; DISPLAY_ONLY/UNVERIFIED tidak untuk biaya final; PROXY bukan lokal aktual. |
| Lokal | 10 observasi REVIEWED; 9 tanpa FK | Produksi ≠ pasar ≠ musim; 9 observasi unresolved tidak menjadi bukti komoditas spesifik; MADIUN_LOCAL = Kab+Kota. |
| Musiman | 1 DISPLAY_ONLY, 72 NOT_AVAILABLE | Tidak ada kalender bulanan yang dikarang; NOT_AVAILABLE bukan off_season. |
| Alergen | {'NO_KNOWN_ALLERGEN': 59, 'CONTAINS': 13, 'UNKNOWN': 1}; cross-contact {'UNKNOWN': 73} | CONTAINS dipakai untuk filter; NO_KNOWN_ALLERGEN bukan bebas; UNKNOWN (BP0032) tetap belum diketahui; cross-contact UNKNOWN tidak boleh dianggap aman; not_guaranteed_free=ya. |

## Gate backend (rancangan)
- Simpan status/eligibility di DB (03b/name fields) dan baca di service; bukan hanya disaring di UI.
- Sebelum kalkulasi gizi/biaya/rekomendasi: cek `eligibility_atribut`/`eligibility_harga`/`eligibility_resep`; blokir `QUARANTINED` dan `NEEDS_HUMAN_REVIEW` dari output produksi; `DISPLAY_ONLY` hanya response bertanda `display_only=true` + alasan.
- Untuk alergen: filter hanya token CONTAINS yang disetujui; bila status bahan UNKNOWN/NO_KNOWN/cross UNKNOWN, response wajib membawa `allergen_status`/`cross_contact_status`/`not_guaranteed_free`; daftar kosong bukan bukti bebas.
- Untuk lokal/musim: response membedakan `production`, `market`, `seasonal`, `proxy`, `not_available`; jangan mencampur `PROXY_JAWA_TIMUR` ke klaim lokal.
- Bila data yang dibutuhkan tidak eligible: lebih baik `NOT_AVAILABLE/BLOCKED` daripada menghasilkan angka 0 atau rekomendasi yang tampak akurat.
- Aturan ini **tidak mengubah** formula SAW/ANDIL/GGL/biaya, bobot, atau alokasi sesi; hanya memfilter/menandai input/output.
