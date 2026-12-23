# 11 — Aturan Porsi, Pembandingan, dan Agregasi Harga

Status: **VERIFIED (aturan desain)**

## 1. Aturan porsi
1. Setiap menu/observasi wajib punya `serving_description` / `portion_description` faktual (mis. "1 porsi nasi + 1 potong ayam + sayur").
2. Berat porsi (`portion_weight_g`) hanya diisi bila ditimbang/diketahui sumbernya; NULL dipertahankan, tidak pernah 0.
3. Tidak mengasumsikan satu porsi semua penyedia sama berat/komposisinya.
4. Satu potong ≠ satu porsi; satu gelas ≠ satu botol; satuan porsi harus tercantum.
5. Ukuran berubah (porsi kecil/sedang/besar) → deskripsi berbeda; tidak otomatis disetarakan.

## 2. Kapan dua observasi sebanding? (semua syarat)
- Menu memiliki identitas standar/kelompok yang sama (`standardized_menu_name` sama atau keputusan pengelompokan manual yang tercatat).
- `menu_form` sama: komponen tunggal dengan komponen tunggal; paket lengkap dengan paket lengkap (komposisi setara); paket sebagian dengan paket sebagian setara.
- Definisi porsi sebanding (deskripsi porsi setara; bila berat diukur, basis & ukuran sama).
- Wilayah operasional sama: MADIUN_LOCAL terpisah dari PROXY_JAWA_TIMUR/PROXY_LUAR_JAWA_TIMUR.
- Status sama-sama layak tampil (VERIFIED; bila dicampur, strata status ditampilkan terpisah).
- Masih dalam masa berlaku (bukan EXPIRED); REJECTED/UNVERIFIED tidak pernah masuk.
- Bukan duplikat eksak (duplikat dihitung sekali setelah review).

## 3. Aturan agregasi
| Kondisi | Yang ditampilkan |
|---|---|
| 0 observasi layak | "Belum tersedia" (NOT_AVAILABLE) |
| 1 observasi layak | Harga tunggal + nama penyedia + tanggal + status + sumber; **tanpa** rentang/rata-rata |
| ≥2 observasi sebanding | Rentang **min–maks** + jumlah penyedia + daftar observasi (penyedia, harga, tanggal, status) |
| Ada observasi tidak sebanding | Tampilkan per kelompok/porsi terpisah; jangan digabung |
| Rata-rata/median | **Tidak ditampilkan pada rilis awal** (DEC-06). Bila disetujui kemudian: hanya pada kelompok sebanding, jumlah sampel & metode jelas, mis. n≥5 penyedia berbeda dalam 1 kelompok; tetap tampilkan rentang & daftar |

## 4. Larangan agregasi
- Dilarang menggabungkan harga paket dengan harga komponen.
- Dilarang menggabungkan menu yang hanya mirip nama tetapi komposisi/bentuk berbeda.
- Dilarang menghitung rata-rata kelompok tidak sebanding.
- Dilarang menganggap harga lama (EXPIRED) sebagai harga terkini atau mencampurnya ke rentang terkini.
- Dilarang menghapus variasi harga antarpenjual.
- Dilarang mencampur lokal dan proxy dalam satu rentang/rata-rata.
- Dilarang menghitung ulang porsi/berat dari asumsi.

## 5. Penyajian angka
- Rupiah bulat (`Rp 12.000`) sesuai `observed_price_idr`; tidak ada konversi satuan.
- Tanggal pengamatan ditampilkan; status ditampilkan sebagai teks (tidak hanya warna).
- Bila hanya ada observasi REVIEWED, label "REVIEWED" tetap tampil; jangan tampil seolah VERIFIED.

## 6. Contoh penerapan (ilustrasi aturan, BUKAN data survei)
- Dua warung menjual "nasi + ayam + sayur" dengan deskripsi porsi setara, keduanya MADIUN_LOCAL, VERIFIED, dalam masa berlaku → tampil rentang min–maks dan 2 penyedia.
- Satu warung menjual "ayam goreng 1 potong" dan satu lagi "paket nasi + ayam goreng + sayur" → tidak sebanding; tampil terpisah.
- Harga "nasi putih 1 porsi" dari Surabaya (PROXY_JAWA_TIMUR) → tidak masuk rentang MADIUN_LOCAL; hanya tampil dengan label proxy.
