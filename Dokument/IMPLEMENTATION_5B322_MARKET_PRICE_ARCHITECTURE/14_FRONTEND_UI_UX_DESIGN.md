# 14 — Desain UI/UX Frontend

Status: **VERIFIED (desain)** | Mockup berlabel SIMULASI: `artifacts/mockup_market_price_SIMULASI.html`

## 1. Prinsip tampilan
- Dua konsep harga selalu terpisah secara visual: **"Masak sendiri (dari resep)"** vs **"Belanja di warung (harga siap santap — referensi)"**.
- Label permanen `DISPLAY_ONLY` pada blok harga siap santap; bukan angka rekomendasi/biaya.
- Status kualitas ditampilkan sebagai teks badge (VERIFIED/REVIEWED/EXPIRED), tidak hanya warna.
- Data tidak tersedia → teks **"Belum tersedia"**; tidak pernah Rp 0 atau angka karangan.
- Data proxy ditampilkan terpisah dengan label mencolok; tidak dicampur ke rentang lokal.

## 2. Struktur komponen (konsep)
- `MarketPriceSection` (baru, terpisah dari `DataQualityPanel`):
  - Header: judul, badge `DISPLAY_ONLY`, catatan singkat "Harga pengamatan penjual, dapat berubah".
  - Blok ringkasan: jika 1 observasi → harga + penyedia + tanggal + status; jika ≥2 sebanding → rentang min–maks + jumlah penyedia; jika 0 → "Belum tersedia".
  - Daftar observasi: nama menu asli penjual, nama standar (bila ada), penyedia, jenis, wilayah administratif, keterangan porsi, berat (atau "Belum tersedia"), tanggal, status, sumber.
  - Peringatan proxy bila ada data PROXY.
  - Footer: tautan kebijakan/verifikasi (opsional); tanpa PII.
- **Biaya masak sendiri** tetap dari perhitungan resep yang sudah ada; tidak berubah, tidak dijumlahkan dengan harga siap santap.

## 3. Penempatan (DEC-07, NEEDS_USER_APPROVAL)
- Opsi A (usulan): section terpisah di halaman detail resep **hanya bila** mapping `VERIFIED_MATCH`; jika tidak ada mapping, tidak menampilkan harga siap santap untuk resep itu (atau tautan ke direktori pasar terpisah).
- Opsi B: halaman direktori "Harga Makanan Siap Santap" terpisah + tautan dari detail resep.
- Apa pun pilihannya: tidak mengubah `meal-plan-results.tsx` atau alur meal planner.

## 4. State UI
- Loading: skeleton; Error: pesan + retry; Empty: "Belum tersedia" dengan penjelasan; Available: kartu observasi; Mixed: kelompok lokal & proxy terpisah; Expired: bagian riwayat berlabel.
- Sumber: tampilkan deskripsi sumber yang aman (mis. "Survei langsung, dokumen bukti tersedia") tanpa membocorkan file privat.

## 5. Aksesibilitas & responsif
- Semantik: `<section aria-labelledby>`, daftar `<ul>` atau tabel ber-header; badge status punya teks; kontras cukup; fokus keyboard terlihat.
- Angka memakai `tabular-nums`; satuan/format Rupiah konsisten.
- Layout 1440/768/390 tanpa overflow horizontal; kartu menumpuk di mobile.
- Tidak mengandalkan warna saja untuk status/proxy.

## 6. Contoh konten (SIMULASI — bukan data nyata)
- Mockup HTML menampilkan: biaya masak sendiri SIMULASI Rp 9.000; warung SIMULASI Rp 12.000 (REVIEWED); rentang SIMULASI Rp 12.000–Rp 15.000 (2 penyedia); contoh proxy SIMULASI Rp 13.500; contoh "Belum tersedia".
- Semua nama/angka/tanggal di mockup fiktif dan diberi label SIMULASI; tidak boleh dianggap hasil survei.
