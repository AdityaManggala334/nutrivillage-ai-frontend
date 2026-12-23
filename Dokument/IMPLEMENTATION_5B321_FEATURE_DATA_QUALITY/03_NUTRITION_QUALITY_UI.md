# 03 — UI Kualitas Gizi per Atribut

Status: **VERIFIED**

## Yang dibangun
- Bagian "Kualitas gizi per atribut" menampilkan 18 atribut gizi per bahan beserta status masing-masing dari `nutrition_attribute_status` (nilai lowercase: verified, reviewed, estimated, unverified, unknown, not_available) dan nilai gizi dari `nutrition_facts`.
- Label status diterjemahkan konsisten lewat `labelKualitasStatus`/`labelNutrien`/`formatNilaiNutrien`; bila nilai NULL atau status tidak tersedia, UI menampilkan teks belum tersedia, bukan 0.
- Backend: `app/services/recipe_quality.py` menyusun blok `nutrition` per bahan tanpa mengubah nilai gizi.

## Verifikasi
- API recipe 60: 3 bahan × 18 atribut; recipe 154: 7 bahan × 18 atribut (`logs/api_quality_e2e.json`, `logs/quality_api_e2e` bukti unit 11 passed).
- Tes unit `tests/test_p5b321_quality_api.py` memastikan NULL tidak menjadi nol dan status diteruskan apa adanya.
- Browser: bagian gizi tampil di ketiga viewport; heading/legenda status hadir; badge status "Terverifikasi" tampil untuk data yang berstatus verified.
- Data gizi inheren memiliki nilai kosong pada dataset (mis. resep DEVELOPMENT_CALCULATION); UI menampilkannya apa adanya.
