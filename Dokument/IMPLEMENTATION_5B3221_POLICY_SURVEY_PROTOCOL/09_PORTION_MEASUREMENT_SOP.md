# 09 — SOP Pengukuran dan Pencatatan Porsi

Status: **DRAF SOP — BELUM DILAKSANAKAN** | Field terkait: `portion_name`, `portion_description`, `item_count`, `portion_weight_g`, `weight_measurement_method`

## 1. Tujuan
Membuat deskripsi porsi konsisten dan jujur agar harga dapat dibandingkan hanya pada porsi yang sebanding, tanpa menaksir atau mengarang ukuran.

## 2. Aturan dasar
- Porsi wajib diberi `portion_name` (mis. "1 porsi", "1 potong", "1 gelas") dan `portion_description` faktual (isi, ukuran relatif, kemasan bila ada).
- `portion_weight_g` hanya diisi bila **ditimbang langsung** (timbangan) atau **tercantum di label penjual**; selain itu **NULL**.
- **Dilarang** menaksir berat dari foto, dari ukuran wadah yang tidak jelas, atau dari pengalaman umum.
- Jangan mengubah NULL menjadi 0; 0 bukan nilai sah untuk berat atau jumlah item.
- Jika `portion_weight_g` NULL → `weight_measurement_method` = `TIDAK_DIUKUR`.
- Jika `item_count` tidak dapat dihitung → NULL, jelaskan di `notes`; jangan diisi 0.

## 3. Metode pengukuran berat
| Nilai `weight_measurement_method` | Syarat | Contoh |
|---|---|---|
| `TIMBANGAN_LANGSUNG` | Berat diukur dengan timbangan yang tersedia dan disetujui penjual | Menimbang satu porsi nasi |
| `LABEL_PENJUAL` | Berat tercantum pada label/kemasan/menu | Kemasan mencantumkan "250 g" |
| `TIDAK_DIUKUR` | Tidak diukur/diketahui; `portion_weight_g` NULL | Umumnya warung tanpa timbangan |
| `LAINNYA` | Metode lain yang dijelaskan di `notes` | Perlu persetujuan verifikator |

## 4. Langkah pencatatan porsi
1. Amati/konfirmasi apa yang termasuk dalam satu porsi (nasi, lauk, sayur, kuah, kemasan).
2. Tulis `portion_name` dan `portion_description` dengan kata sendiri yang faktual; hindari klaim kuantitatif yang tidak diukur.
3. Bila memungkinkan dan diizinkan, timbang porsi; catat `portion_weight_g` dan `TIMBANGAN_LANGSUNG`.
4. Bila label tersedia, salin angka berat dan gunakan `LABEL_PENJUAL`; simpan bukti label (dengan izin).
5. Bila tidak diukur, biarkan `portion_weight_g` NULL dan pilih `TIDAK_DIUKUR`.
6. Hitung `item_count` hanya bila item dapat dihitung (mis. jumlah potong); jika tidak, NULL + penjelasan.
7. Jika ada beberapa ukuran porsi (kecil/sedang/besar), buat observasi terpisah untuk masing-masing porsi dan harganya.

## 5. Kesalahan yang dilarang
- Menaksir berat dari foto atau membandingkan dengan porsi warung lain.
- Mengisi 0 untuk berat/jumlah yang tidak diketahui.
- Menggabungkan dua ukuran porsi dalam satu baris.
- Menyalin `portion_description` generik tanpa melihat/konfirmasi ("porsi standar" saja tanpa rincian).
- Mengisi `TIMBANGAN_LANGSUNG` tanpa benar-benar menimbang.

## 6. Porsi dan pembandingan harga
- Dua observasi hanya sebanding untuk rentang harga bila porsi, satuan, kategori/menu, kondisi `NORMAL`, dan wilayah lokal sesuai.
- Porsi dengan `portion_weight_g` NULL tetap dapat ditampilkan individual dengan deskripsi porsinya; jangan dianggap sama dengan porsi lain hanya karena nama menu mirip.
- Verifikator dapat menolak bila porsi tidak jelas (`PORSI_TIDAK_JELAS`).

## 7. Contoh (SIMULASI — BUKAN DATA SURVEI NYATA)
Contoh pada `artifacts/contoh_formulir_terisi_SIMULASI.html`: porsi "1 porsi" dengan `portion_weight_g` NULL dan `weight_measurement_method` `TIDAK_DIUKUR`. Contoh ini hanya ilustrasi pengisian, bukan hasil pengukuran nyata.
