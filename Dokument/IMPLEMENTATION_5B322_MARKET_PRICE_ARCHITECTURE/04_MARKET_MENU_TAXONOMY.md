# 04 — Taksonomi Menu Pasar & Identitas Menu

Status: **VERIFIED (taksonomi)** | Detail: `artifacts/menu_taxonomy.csv`

## 1. Dua lapis identitas menu
- **Nama asli penjual** (`vendor_menu_name`, wajib): persis seperti tertulis/diucapkan penjual; tidak diubah.
- **Nama standar pembanding** (`standardized_menu_name`, opsional): dari taksonomi/katalog standar; NULL bila tidak ada padanan.
- Satu menu standar dapat dimiliki banyak penyedia dan banyak variasi penjual; sebaliknya satu penyedia dapat punya banyak menu.
- Menu standar TIDAK otomatis dipetakan ke resep NutriVillage. Mapping resep opsional dengan `mapping_status` + bukti.

## 2. Kategori & bentuk menu
| Kategori | Bentuk | Definisi | Contoh istilah umum |
|---|---|---|---|
| MAKANAN_POKOK | Komponen tunggal | Makanan pokok 1 porsi | Nasi putih 1 porsi, nasi merah, nasi kuning |
| LAUK_HEWANI | Komponen tunggal | Lauk protein hewani | Ayam goreng 1 potong, telur dadar, ikan bumbu |
| LAUK_NABATI | Komponen tunggal | Lauk protein nabati | Tempe goreng, tahu bacem |
| SAYUR | Komponen tunggal | Sayur 1 porsi | Tumis kangkung, sayur asem |
| MAKANAN_LENGKAP_PAKET | Paket lengkap | Beberapa komponen dalam satu harga | Nasi + ayam + sayur, nasi pecel, nasi rames |
| PAKET_SEBAGIAN | Paket sebagian | 2 komponen/paket tidak lengkap | Nasi + sayur, nasi + telur |
| SARAPAN | Tunggal/paket | Makanan khas pagi | Bubur, lontong sayur |
| MAKANAN_RINGAN | Komponen tunggal | Jajanan/camilan | Pisang goreng, tempe mendoan, kue |
| BUAH_SIAP_KONSUMSI | Komponen tunggal | Buah siap makan | Potong pepaya, pisang 1 buah, rujak |
| MINUMAN | Komponen tunggal | Minuman siap konsumsi | Es teh, air mineral |
| LAINNYA / UNKNOWN | Unknown | Di luar taksonomi / belum jelas | — |

## 3. Aturan pembeda yang wajib
- `menu_form`: `KOMPONEN_TUNGGAL`, `PAKET_LENGKAP`, `PAKET_SEBAGIAN`, `UNKNOWN`.
- Contoh pemisahan: "Nasi putih satu porsi" (komponen) ≠ "Nasi + ayam + sayur satu paket" (paket lengkap). Harga komponen tidak boleh disamakan dengan harga paket.
- Untuk paket, isi komponen dicatat di `package_components` (JSON) atau tabel anak `market_menu_components` bila diketahui. Bila tidak diketahui → NULL, bukan asumsi.
- Harga satu komponen tidak boleh dijumlahkan otomatis menjadi harga paket atau sebaliknya.

## 4. Mapping ke resep NutriVillage
| mapping_status | Arti | Syarat |
|---|---|---|
| UNMAPPED | Belum dinilai/tidak ada padanan | default |
| CANDIDATE | Kandidat padanan | Ada kesamaan kategori/nama; belum diverifikasi; tidak boleh dipakai sebagai klaim padanan |
| VERIFIED_MATCH | Padanan terverifikasi | Komposisi/bentuk/bahan sesuai bukti; `mapping_evidence` wajib; disetujui |
| REJECTED_DIFFERENT_COMPOSITION | Ditolak | Komposisi/bahan/bentuk berbeda; alasan tersimpan |

- Menggunakan `recipe_mapping_id` hanya bila resep benar-benar ada di DB aktif dan mapping valid; tidak memakai ID resep lama/legacy tanpa pemetaan valid.
- Contoh penolakan: menu penjual "pecel" berisi bahan berbeda dari resep standar → REJECTED_DIFFERENT_COMPOSITION, bukan dipaksa CANDIDATE.
- Mapping tidak mengubah resep, gizi, biaya, atau ranking; hanya tautan referensi tampilan.

## 5. Yang belum tersedia
- `standardized_menu_name` definitif dan daftar menu standar Madiun belum disusun dari data riil (NOT_AVAILABLE); taksonomi ini kerangka awal yang perlu ditinjau pengguna.
