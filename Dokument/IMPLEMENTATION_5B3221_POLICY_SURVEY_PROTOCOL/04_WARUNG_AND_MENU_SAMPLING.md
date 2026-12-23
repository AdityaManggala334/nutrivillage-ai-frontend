# 04 — Desain Sampling Warung dan Menu

Status: **DRAF TERVERIFIKASI SEBAGAI DESAIN** | Pelaksanaan: **BELUM DILAKUKAN** | Template: `artifacts/warung_sampling_template.csv`, `artifacts/menu_sampling_template.csv`

## 1. Tujuan sampling
Memperoleh observasi harga menu siap santap dari warung makan umum di Kabupaten Madiun dan Kota Madiun untuk **uji protokol dan eksplorasi awal**, bukan untuk mengestimasi rata-rata populasi atau mengklaim keterwakilan seluruh warung.

## 2. Unit sampling dan unit observasi
- **Unit sampling utama**: warung makan umum (`WARUNG_MAKAN`) yang memenuhi kriteria inklusi.
- **Unit sampling sekunder**: menu yang dijual di warung terpilih.
- **Unit observasi**: satu menu × satu warung × satu lokasi × satu tanggal/waktu × satu deskripsi porsi × satu harga. Menu dengan ukuran porsi berbeda atau harga berbeda = observasi terpisah.
- **Populasi target**: warung makan umum di Kabupaten Madiun dan Kota Madiun. Tidak ada daftar kerangka sampel populasi yang diklaim lengkap.

## 3. Kriteria inklusi dan eksklusi
**Inklusi**
- Menjual makanan siap santap kepada masyarakat umum dan dikategorikan sebagai `WARUNG_MAKAN`.
- Berada di Kabupaten Madiun atau Kota Madiun; asal administratif dicatat terpisah.
- Memiliki minimal satu menu dari 9 kategori yang harganya dapat diamati/dikonfirmasi.
- Pemilik/penjaga bersedia diobservasi secara singkat dan, bila diperlukan, memberi izin pengambilan bukti.
- Lokasi dan identitas warung dapat ditelusuri (nama warung boleh tidak diketahui, tetapi kode, kecamatan, dan lokasi/sumber harus cukup).

**Eksklusi**
- Kantin sekolah, kantin kampus, kantin instansi/fasilitas umum, katering, pedagang makanan keliling, penyedia makanan institusional, atau usaha lain di luar `WARUNG_MAKAN`.
- Warung di luar Kabupaten/Kota Madiun (tidak dicatat sebagai lokal; proxy tidak digunakan pada pilot).
- Harga tidak jelas/tidak dapat dikonfirmasi, menu tidak dapat diidentifikasi, atau lokasi tidak dapat ditelusuri.
- Menolak diobservasi, situasi tidak aman, atau tidak ada menu yang sesuai kategori.
- Duplikat kunjungan warung yang sama pada gelombang/tanggal yang sama tanpa rencana pengulangan.

## 4. Metode sampling warung (eksploratif non-probabilitas)
- **Purposive quota** pada dua wilayah administratif (Kabupaten Madiun dan Kota Madiun) dan tipe lokasi yang beragam: `PASAR`, `PERMUKIMAN`, `JALAN_UTAMA`, `LAINNYA`.
- **Rute kunjungan**: enumerator menempuh rute yang ditetapkan untuk area terpilih dan mengunjungi warung yang memenuhi kriteria; tidak memilih berdasarkan harga murah/mahal atau kemudahan semata.
- **Kuota**: setiap wilayah administratif dan tipe lokasi yang disepakati harus terisi sesuai pilihan pilot; jumlah final menunggu persetujuan pengguna.
- **Pencatatan semua kunjungan**: warung yang ditemui tetapi tidak memenuhi kriteria atau menolak dicatat di `warung_sampling_template.csv` beserta alasan; jangan hanya mencatat yang berhasil.
- **Identitas**: `vendor_code` unik per warung-lokasi; nama warung boleh kosong (NULL) bila tidak diketahui; jangan mengarang. `vendor_type` selalu `WARUNG_MAKAN`.
- **Kunjungan ulang**: gunakan `vendor_code` yang sama untuk observasi baru; harga/menu yang berubah tidak menimpa baris lama.

## 5. Metode sampling menu
Setiap warung yang terpilih dapat menghasilkan **satu sampai dua observasi menu** (batas persis mengikuti kuota pilot yang disetujui):
1. **Prioritas 1 — `MAKANAN_LENGKAP`**: bila warung menjual menu lengkap (mis. nasi + lauk + sayur), pilih satu menu lengkap. Jangan mengategorikan paket sebagai komponen individual.
2. **Prioritas 2 — kategori rotasi**: bila kuota dua menu mengizinkan, pilih satu menu dari kategori target yang dirotasi menurut urutan kunjungan/hari: `LAUK_HEWANI` → `LAUK_NABATI` → `SAYURAN` → `MAKANAN_POKOK` → `MAKANAN_RINGAN` → `MINUMAN` → `BUAH` → `OTHER`. Jika kategori target tidak tersedia, lanjut ke kategori rotasi berikutnya dan catat alasannya.
3. **Bila ada beberapa menu dalam kategori target**: catat semua menu yang terlihat pada `menu_sampling_template.csv`, lalu pilih menu dengan nomor urut terkecil pada daftar/papan menu (kiri ke kanan, atas ke bawah) untuk kategori tersebut. Aturan ini transparan dan tidak memilih berdasarkan harga; keterbatasannya dicatat sebagai potensi bias urutan menu.
4. **Nama menu**: `vendor_menu_name` dipertahankan persis; `standardized_menu_name` opsional untuk membantu pencarian, tidak menggantikan nama asli.
5. **Harga/porsi/kondisi**: setiap ukuran porsi, kondisi promo/bersyarat, atau satuan berbeda dicatat sebagai observasi terpisah, bukan digabung.

## 6. Variasi lokasi dan rencana pengulangan
- Lokasi dipilih untuk mencakup pasar, permukiman, jalan utama, dan tipe lain yang disetujui; masing-masing wilayah administratif harus terwakili.
- **Gelombang 1**: survei dasar sesuai opsi pilot.
- **Gelombang 2**: kunjungan ulang pada subset warung/menu (usulan 25–30% sampel atau minimal satu warung per kecamatan terpilih) setelah 7–14 hari untuk menguji konsistensi harga dan SOP. Harga baru = observasi baru; histori tetap.
- Pengulangan bukan untuk klaim representatif; hanya untuk memeriksa variasi dan keandalan prosedur. Jadwal final menunggu persetujuan.

## 7. Potensi bias dan batas generalisasi
- Bias pemilihan lokasi/warung (purposive, aksesibilitas), bias papan harga terlihat, bias urutan menu, bias penolakan, bias waktu/hari, dan bias enumerator.
- Mitigasi: kuota wilayah/tipe lokasi, rute dan aturan menu tertulis, pencatatan penolakan, pelatihan, verifikasi independen, dan pelaporan keterbatasan.
- **Batas**: hasil tidak boleh diklaim mewakili seluruh warung di Kabupaten/Kota Madiun; tidak boleh dihitung sebagai estimasi populasi atau mean/median pada pilot.

## 8. Pilihan desain sampling
Tiga opsi (Pilot Kecil, Menengah, Luas) dirinci di `13_PILOT_DESIGN_OPTIONS.md`. Rekomendasi awal: **Opsi A (pilot kecil)** untuk menguji formulir, SOP, dan privasi; jumlah sampel final belum ditetapkan dan wajib disetujui pengguna.
