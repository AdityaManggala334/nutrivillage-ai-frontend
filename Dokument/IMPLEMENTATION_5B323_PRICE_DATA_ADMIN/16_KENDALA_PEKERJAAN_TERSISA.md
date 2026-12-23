# 16 — Kendala & Pekerjaan Tersisa

## Kendala/keterbatasan yang diketahui
1. **Kualitas data siap santap:** 138 observasi berasal dari agregator publik (harga delivery) dan seluruhnya `UNVERIFIED`. Harga dapat berbeda dengan dine-in; 108 baris belum jelas Kabupaten vs Kota Madiun; berat porsi `NULL` (tidak diukur); kategori menu diklasifikasikan otomatis dari nama menu dan perlu ditinjau admin.
2. **Data bahan belum lengkap:** 69 baris `scraped_prices` belum dipetakan ke bahan master (termasuk komoditas non-pangan); 13 baris bersatuan tak terukur; 102 scraped pending; 51 harga Dataset FINAL masih placeholder `UNVERIFIED`.
3. **Scraper existing:** uji coba otomatis SISKAPERBAPO mendapat HTTP 403 karena endpoint memerlukan sesi/CSRF token; data 105 baris sudah tersimpan dan terverifikasi silang manual, tetapi tombol "Ambil Sekarang"/scraper terjadwal dapat gagal sampai penanganan CSRF ditambahkan. Tidak diperbaiki pada stage ini agar tidak memperluas lingkup.
4. **Tampilan publik:** halaman admin sudah ada; belum ada halaman publik/detail resep untuk menampilkan harga siap santap berlabel `DISPLAY_ONLY` (konsep desain 14 opsi B). Tidak diminta eksplisit pada stage ini.
5. **Kompatibilitas DB:** migrasi hanya diuji SQLite; MySQL/TiDB belum diuji dan tidak diklaim kompatibel.
6. **Bukti & retensi:** belum ada unggah foto/struk (hash/redaksi) dan job otomatis penandaan EXPIRED; saat ini EXPIRED dihitung efektif saat baca dan dapat ditetapkan admin.
7. **Rate limit** endpoint admin baru belum ditambahkan (admin-only).

## Pekerjaan tersisa yang disarankan
- Admin meninjau/menolak/menyetujui 138 observasi siap santap (mulai dari Warung Bento/Depot Bu Sul yang datanya terbanyak) dan melengkapi kabupaten/kota.
- Admin memetakan/menolak 102 scraped pending; tambahkan padanan master hanya bila identitas jelas (jangan paksa Beras Premium/Jagung pipilan/Indomie).
- Survei lapangan primer atau konfirmasi warung untuk menaikkan status `REVIEWED`/`VERIFIED` dan mengukur porsi (opsional).
- Perbaiki CSRF/sesi scraper SISKAPERBAPO bila tombol refresh harus berfungsi.
- Tambah endpoint publik read-only `DISPLAY_ONLY` (hanya status layak tampil) bila akan ditampilkan ke pengguna; tetap tidak masuk SAW/GGL.
- Uji migrasi di MySQL/TiDB pada salinan sebelum klaim kompatibilitas.
