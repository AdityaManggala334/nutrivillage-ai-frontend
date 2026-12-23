# 06 — Formulir Lapangan Survei

Status: **DRAF FORMULIR — BELUM DISETUJUI** | Template kosong: `artifacts/survey_form_template.csv` dan `artifacts/formulir_survei_dapat_dicetak.html` | Contoh: `artifacts/contoh_formulir_survei_SIMULASI.csv` dan `artifacts/contoh_formulir_terisi_SIMULASI.html`

## 1. Prinsip formulir
- Satu baris/lembar = satu observasi (satu menu, satu warung, satu lokasi, satu tanggal/waktu, satu porsi, satu harga).
- Ringkas: hanya 35 field sesuai brief; kode, bukan nama pribadi.
- **Kategori penjual sudah dicetak `WARUNG_MAKAN`**; tidak ada pilihan kategori vendor lain.
- Section A–F diisi enumerator; section G diisi/dilengkapi verifikator. `verification_status` awal `UNVERIFIED`.
- Jangan mengarang. Data tidak diketahui = kosong/NULL; jangan diisi 0. Jangan menaksir berat dari foto.

## 2. Struktur field formulir
| Bagian | Field |
|---|---|
| A. Identitas survei | `observation_code`, `survey_date`, `survey_time`, `enumerator_code`, `observation_method` |
| B. Identitas warung | `vendor_code`, `vendor_name` (opsional), `vendor_type` = `WARUNG_MAKAN`, `kabupaten_kota`, `kecamatan`, `desa_kelurahan` (opsional), `location_description` (opsional) |
| C. Identitas menu | `vendor_menu_name`, `standardized_menu_name` (opsional), `menu_category`, `menu_description`, `package_components` (opsional) |
| D. Harga | `observed_price_idr`, `price_unit`, `price_condition`, `observed_at` |
| E. Porsi | `portion_name`, `portion_description`, `item_count`, `portion_weight_g` (opsional), `weight_measurement_method` |
| F. Bukti | `evidence_type`, `evidence_reference`, `evidence_date`, `privacy_review_status` |
| G. Verifikasi | `verification_status`, `verifier_code`, `verification_date`, `rejection_reason`, `notes` |

Definisi tipe, nilai yang diizinkan, dan aturan validasi per field ada di `07_TECHNICAL_DATA_DICTIONARY.md` dan `artifacts/survey_data_dictionary.csv`.

## 3. Pilihan nilai utama
- `observation_method`: OBSERVASI_LANGSUNG, WAWANCARA_SINGKAT, DOKUMENTASI_DAFTAR_HARGA, KOMBINASI, BUKTI_TRANSAKSI, LAINNYA.
- `kabupaten_kota`: KABUPATEN_MADIUN atau KOTA_MADIUN (pilot), keduanya `MADIUN_LOCAL`.
- `menu_category`: MAKANAN_LENGKAP, MAKANAN_POKOK, LAUK_HEWANI, LAUK_NABATI, SAYURAN, BUAH, MAKANAN_RINGAN, MINUMAN, OTHER.
- `price_unit`: PER_PORSI, PER_POTONG, PER_BUAH, PER_BUNGKUS, PER_GELAS, PER_BOTOL, PER_PAKET, LAINNYA.
- `price_condition`: NORMAL, PROMO, CONDITIONAL, UNKNOWN.
- `weight_measurement_method`: TIMBANGAN_LANGSUNG, LABEL_PENJUAL, TIDAK_DIUKUR, LAINNYA.
- `evidence_type`: FOTO_PAPAN_MENU, FOTO_MENU, CATATAN_OBSERVASI, STRUK, DOKUMENTASI_HARGA, LAINNYA.
- `privacy_review_status`: PENDING, CLEAR, REDACTED, REJECTED.
- `verification_status` (tersimpan): UNVERIFIED, REVIEWED, VERIFIED, REJECTED.

## 4. Formulir siap cetak (ringkasan)
Formulir A4 dapat dicetak dari `artifacts/formulir_survei_dapat_dicetak.html` (tanpa data). Susunan bagian:

1. **Kepala**: judul, wilayah, label "Formulir kosong", petunjuk singkat.
2. **A. Identitas survei**: lima field dengan garis isian; `observation_method` pilihan.
3. **B. Identitas warung**: `vendor_type` tercetak `WARUNG_MAKAN`; pilihan kabupaten/kota; kecamatan wajib; nama/desa/lokasi opsional.
4. **C. Identitas menu**: nama asli wajib; nama standar opsional; kategori 9 pilihan; deskripsi; komponen paket opsional.
5. **D. Harga**: harga rupiah bulat, satuan, kondisi, tanggal pengamatan.
6. **E. Porsi**: nama porsi, deskripsi porsi, jumlah item (NULL bila tidak dapat dihitung), berat (NULL bila tidak diukur), metode ukur.
7. **F. Bukti**: jenis, referensi internal, tanggal, status tinjauan privasi.
8. **G. Verifikasi**: status, kode/tanggal verifikator, alasan penolakan, catatan.
9. **Kaki**: pernyataan formulir kosong, bukan data survei; rujukan SOP.

## 5. Petunjuk singkat enumerator
- Jelaskan tujuan singkat dan minta izin sebelum mengamati/memotret.
- Catat satu menu; jika warung menjual beberapa ukuran porsi, gunakan formulir terpisah.
- Pertahankan nama menu asli; kategori harus sesuai bentuk (paket lengkap = `MAKANAN_LENGKAP`).
- Tulis `NULL`/kosongkan field yang tidak diketahui; jangan menebak angka, porsi, atau berat.
- Jangan mencatat telepon, NIK, nama pribadi, atau wajah.
- Serahkan ke verifikator; jangan mengisi status `REVIEWED`/`VERIFIED`/`REJECTED`.

## 6. Contoh pengisian (SIMULASI)
Contoh dua baris ada di `artifacts/contoh_formulir_survei_SIMULASI.csv` dan versi cetak di `artifacts/contoh_formulir_terisi_SIMULASI.html`. Seluruh nama, kode, angka, tanggal, dan status di contoh adalah **SIMULASI — BUKAN DATA SURVEI NYATA**; harganya fiktif dan tidak boleh dipakai sebagai data nyata. Contoh menunjukkan:
- `SIM-001`: menu lengkap `MAKANAN_LENGKAP`, berat NULL dengan metode `TIDAK_DIUKUR`, status `UNVERIFIED`.
- `SIM-002`: lauk `LAUK_NABATI`, `vendor_name` kosong untuk menunjukkan nama warung boleh tidak tersedia, harga per potong.

## 7. Versi dan pengesahan
Formulir ini berstatus draf. Pilot hanya boleh memakai formulir setelah disetujui pengguna; perubahan field harus dicatat sebagai versi baru.
