# 05 — UI Bukti Alergen

Status: **VERIFIED**

## Yang dibangun
- Bagian "Bukti alergen" menampilkan pernyataan alergen dan bukti `allergen_final_evidence` per bahan: status pernyataan (CONTAINS, NO_KNOWN_ALLERGEN_IN_REFERENCE_LIST, UNKNOWN, UNKNOWN_PRODUCT_DEPENDENT), komponen alergen, `cross_contact_status`, dan `not_guaranteed_free`.
- Selama cross-contact UNKNOWN, UI tidak pernah mengklaim "bebas alergen"; selalu menampilkan peringatan kontak silang dan "tidak dijamin bebas" bila `not_guaranteed_free = ya`.
- Data ditampilkan apa adanya dari backend; tidak ada penyederhanaan multi-alergen.

## Data aktual (read-only)
- Bukti final: CONTAINS 14, NO_KNOWN_ALLERGEN_IN_REFERENCE_LIST 59, UNKNOWN 1, UNKNOWN_PRODUCT_DEPENDENT 5; total 79 baris.
- Semua baris `cross_contact_status=UNKNOWN`; `not_guaranteed_free=ya`.

## Verifikasi
- API recipe 60/154: tiap bahan membawa minimal 1 bukti alergen (`logs/api_quality_e2e.json`).
- Browser: heading alergen + peringatan kontak silang tampil; tidak ada teks klaim bebas alergen.
