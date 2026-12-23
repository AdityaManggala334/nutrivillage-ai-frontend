# 02 — Review Delapan Keputusan Kebijakan (DEC-01 s.d. DEC-08)

Semua keputusan di bawah berstatus **NEEDS_USER_APPROVAL**. Rekomendasi belum berlaku sampai disetujui pengguna secara eksplisit. Data pendukung: `artifacts/decision_matrix.csv` dan `artifacts/open_decisions.csv`.

## DEC-01 — Masa Berlaku Harga
- **Masalah yang harus diselesaikan**: harga warung dapat berubah; perlu batas yang jelas antara "harga terkini" dan riwayat agar data usang tidak disajikan sebagai harga berlaku.
- **Usulan awal**: 90 hari kalender sejak `observed_at`.
- **Alternatif**: 30 hari (lebih ketat, beban survei tinggi); 60 hari; 90 hari; 180 hari (lebih longgar, risiko usang); tanpa kedaluwarsa (tidak disarankan).
- **Keuntungan 90 hari**: kompromi satu kuartal; cukup untuk satu siklus pilot dan pengulangan; tidak menuntut survei ulang terlalu sering.
- **Kekurangan**: harga bisa berubah sebelum 90 hari; butuh jadwal verifikasi ulang dan sumber daya.
- **Risiko**: harga usang tampil sebagai terkini bila expiry tidak ditegakkan; histori hilang bila baris dihapus.
- **Rekomendasi**: 90 hari kalender untuk tampil sebagai harga terkini. Lewat 90 hari, status efektif menjadi `EXPIRED` dan hanya tampil sebagai riwayat berlabel tanggal; penjual tutup/menu berubah -> `EXPIRED` segera; verifikasi ulang membuat observasi baru, bukan memperpanjang baris lama; histori tidak dihapus; `observed_at` selalu tampil. Retensi bukti mengikuti DEC-03, bukan 90 hari.
- **Konsekuensi operasional**: query publik memfilter effective status; UI menampilkan tanggal pengamatan; pilot perlu rencana pengulangan; tidak mengubah SAW/biaya resep.
- **Status persetujuan**: `NEEDS_USER_APPROVAL`.

## DEC-02 — Pencatat dan Verifikator
- **Masalah yang harus diselesaikan**: data lapangan mentah tidak boleh langsung dianggap benar; perlu pemisahan siapa yang mencatat dan memverifikasi, termasuk pengecualian yang dapat diaudit.
- **Usulan awal**: enumerator mencatat → `UNVERIFIED`; verifikator berbeda memeriksa data dan bukti; data belum terverifikasi tidak boleh diklaim terverifikasi.
- **Alternatif**: satu orang merangkap pencatat–verifikator (risiko konflik kepentingan); dua verifikator penuh (beban tinggi); verifikasi eksternal (tidak realistis untuk pilot terbatas).
- **Keuntungan**: pemisahan tugas, akuntabilitas, dan kualitas bukti meningkat.
- **Kekurangan**: butuh minimal dua orang; antrean verifikasi dapat menjadi bottleneck.
- **Risiko**: self-review lolos sebagai verifikasi; verifikasi formalitas karena formulir lengkap; pengecualian tidak tercatat.
- **Rekomendasi**: satu enumerator dan satu verifikator berbeda minimal; verifikator memeriksa kelengkapan, konsistensi, bukti, privasi, duplikasi. Terima pemeriksaan dasar → `REVIEWED`; tolak → `REJECTED` dengan alasan; perlu perbaikan → dikembalikan dan tetap `UNVERIFIED` dengan catatan. `VERIFIED` hanya bila kriteria verifikasi independen terpenuhi (mis. konfirmasi ulang/verifikator kedua). Bila terpaksa satu orang, pengecualian wajib dicatat dan diaudit; data tidak boleh diklaim `VERIFIED`. Verifikator tidak mengedit isi observasi; koreksi melalui observasi baru.
- **Konsekuensi operasional**: kode anonim enumerator/verifikator, antrean verifikasi, log audit, pelatihan; RBAC final menunggu DEC-05.
- **Status persetujuan**: `NEEDS_USER_APPROVAL`.

## DEC-03 — Retensi Bukti dan Privasi
- **Masalah yang harus diselesaikan**: bukti diperlukan untuk verifikasi/audit tetapi harus meminimalkan data pribadi dan membatasi masa simpan.
- **Usulan awal**: kumpulkan data seminimal mungkin; simpan bukti secara privat; redaksi data pribadi; usulan retensi bukti mentah 12 bulan.
- **Alternatif**: bukti mentah 6 bulan; 12 bulan (usulan); 24 bulan; tanpa batas (tidak disarankan). Metadata non-pribadi tetap dipertahankan.
- **Keuntungan 12 bulan**: cukup untuk evaluasi pilot dan audit; ruang penyimpanan dan risiko privasi lebih kecil.
- **Kekurangan**: bila evaluasi/audit berlangsung lebih dari 12 bulan, bukti mentah mungkin sudah dihapus.
- **Risiko**: foto memuat wajah/pelat/telepon/NIK; bukti diunggah publik; retensi tidak jelas.
- **Rekomendasi**: bukti mentah (foto/struk/catatan mentah) disimpan privat dengan akses terbatas dan ditinjau privasinya; usulan retensi 12 bulan sejak observasi lalu dihapus/dimusnahkan terkendali kecuali perpanjangan disetujui. Metadata non-pribadi (harga, menu, status, tanggal, kode) dipertahankan untuk histori. Jangan mengumpulkan data pribadi yang tidak perlu; jangan mengklaim kepatuhan hukum tanpa telaah.
- **Konsekuensi operasional**: penyimpanan terbatas, prosedur redaksi/penghapusan, penanggung jawab data, checklist privasi; persetujuan pengguna diperlukan sebelum pengumpulan bukti.
- **Status persetujuan**: `NEEDS_USER_APPROVAL`.

## DEC-04 — Migration Database Aditif
- **Masalah yang harus diselesaikan**: penyimpanan terstruktur nanti membutuhkan tabel, tetapi database aktif dan tabel lama tidak boleh rusak.
- **Usulan awal**: rencana tabel `market_*` aditif setelah persetujuan, dengan backup/restore, preflight, validasi pasca-migration, dan uji DB terisolasi.
- **Alternatif**: memakai tabel `prices` yang ada (tidak sesuai karena terikat bahan); menyimpan hanya CSV/berkas (sulit dijaga integritasnya); migration langsung ke DB aktif tanpa backup (ditolak).
- **Keuntungan**: domain terpisah tidak mengubah tabel resep, bahan, gizi, harga bahan, atau mesin rekomendasi.
- **Kekurangan**: menambah kompleksitas skema dan menuntut prosedur migration yang hati-hati.
- **Risiko**: migration destruktif, pengujian tidak terisolasi mengenai DB aktif, rollback tidak teruji.
- **Rekomendasi**: migration aditif terpisah hanya pada stage implementasi setelah persetujuan; jangan ubah/drop tabel lama; wajib backup terverifikasi, preflight, uji restore/rollback, pengujian pada DB terisolasi, validasi `integrity_check`, `foreign_key_check`, dan jumlah baris. **Tidak ada migration pada stage ini.**
- **Konsekuensi operasional**: implementasi ditunda; tidak boleh ada operasi tulis pada DB aktif sebelum persetujuan dan stage terpisah.
- **Status persetujuan**: `NEEDS_USER_APPROVAL`.

## DEC-05 — Hak Akses Penulis
- **Masalah yang harus diselesaikan**: perlu batas kewenangan membuat, mengubah, memverifikasi, mengarsipkan, dan melihat bukti agar tidak terjadi penyalahgunaan atau kebocoran.
- **Usulan awal**: RBAC least privilege untuk Administrator, Petugas Pencatat Survei, Verifikator, Masyarakat Umum, dan Petugas SPPG.
- **Alternatif**: semua pengguna login boleh menulis (ditolak); hanya satu admin untuk semua tugas (risiko superuser); semua Petugas SPPG boleh mengelola harga warung (ditolak).
- **Keuntungan**: perlindungan data/bukti dan pemisahan tugas; Petugas SPPG tidak otomatis mengelola harga warung.
- **Kekurangan**: menambah peran dan pelatihan; tim kecil mungkin perlu pengecualian tercatat.
- **Risiko**: superuser berlebihan, self-verification, perubahan tanpa audit, akses bukti mentah bocor.
- **Rekomendasi (usulan matriks)**:

| Aksi | Administrator | Petugas Pencatat Survei | Verifikator | Masyarakat Umum | Petugas SPPG |
|---|---|---|---|---|---|
| Kelola pengguna, peran, konfigurasi | Ya | Tidak | Tidak | Tidak | Tidak |
| Buat observasi baru | Tidak secara default; akun terpisah bila ditunjuk | Ya | Tidak | Tidak | Tidak |
| Ubah observasi milik sendiri sebelum diajukan | Tidak | Ya (terbatas) | Tidak | Tidak | Tidak |
| Ajukan verifikasi | Tidak | Ya | Tidak | Tidak | Tidak |
| Tinjau dan beri `REVIEWED` | Tidak | Tidak | Ya (bukan pencatat) | Tidak | Tidak |
| Beri `VERIFIED` | Tidak | Tidak | Ya hanya bila kriteria independen terpenuhi | Tidak | Tidak |
| Tolak `REJECTED` | Tidak | Tidak | Ya + alasan | Tidak | Tidak |
| Tandai `EXPIRED`/arsip | Ya (dengan audit) | Tidak | Ya (dengan alasan) | Tidak | Tidak |
| Lihat bukti mentah | Ya (terbatas untuk audit) | Terbatas: milik sendiri sebelum diajukan | Ya (sesuai tugas) | Tidak | Tidak |
| Baca harga layak tampil | Ya | Ya | Ya | Ya | Ya |
| Baca riwayat `EXPIRED` berlabel | Ya | Ya | Ya | Ya bila UI menyediakan | Ya |

- Catatan: Petugas SPPG **tidak otomatis** berwenang mengelola/menulis harga warung. Tidak ada hard delete. Administrator tidak menjadi verifikator rutin; pengecualian harus tercatat dan diaudit.
- **Konsekuensi operasional**: penetapan akun/role, pelatihan, audit akses. RBAC final belum ditetapkan.
- **Status persetujuan**: `NEEDS_USER_APPROVAL`.

## DEC-06 — Statistik Harga
- **Masalah yang harus diselesaikan**: harga antar warung tidak selalu sebanding karena porsi, menu, dan kondisi berbeda; ringkasan statistik dapat menyesatkan.
- **Usulan awal**: tampilkan observasi individual; rentang hanya untuk kelompok sebanding; mean/median perlu metodologi dan kecukupan sampel.
- **Alternatif**: mean/median langsung dari semua data (risiko presisi semu); satu rentang global tanpa syarat pembandingan (risiko mencampur porsi); hanya satu angka agregat tanpa jumlah sampel (ditolak).
- **Keuntungan**: observasi individual + rentang terbatas menjaga konteks, transparansi, dan tidak mengarang representasi populasi.
- **Kekurangan**: pengguna harus membaca beberapa baris; tidak ada angka tunggal yang sederhana.
- **Risiko**: menggabungkan porsi/menu/status berbeda; rata-rata dari n kecil tampak mewakili populasi; harga kedaluwarsa ikut dihitung.
- **Rekomendasi**: pada pilot **tidak menampilkan mean/median**. Satu observasi ditampilkan sebagai harga satu warung. Rentang min–maks hanya untuk observasi sebanding: kategori/menu sesuai, `price_unit` sama, `price_condition` NORMAL, porsi setara, wilayah lokal, status layak tampil, masih berlaku, bukan duplikat; tampilkan jumlah observasi dan jumlah warung. Harga `EXPIRED` hanya riwayat. Jangan menetapkan ambang sampel arbiter; mean/median memerlukan protokol analisis dan justifikasi kecukupan sampel yang disetujui.
- **Konsekuensi operasional**: API/UI perlu logika kelompok sebanding dan count; setiap angka disertai tanggal, status, porsi, cakupan.
- **Status persetujuan**: `NEEDS_USER_APPROVAL`.

## DEC-07 — Penempatan UI
- **Masalah yang harus diselesaikan**: harga beli di warung tidak boleh tercampur dengan biaya masak sendiri atau tampil seolah bagian dari rekomendasi/angka resmi.
- **Usulan awal**: halaman khusus harga warung sebagai MVP, terpisah dari detail resep dan hasil rekomendasi.
- **Alternatif**: (1) detail resep — dekat konteks tetapi memerlukan pemetaan resep dan risiko pencampuran; (2) halaman eksplorasi menu — berguna tetapi menambah lingkup; (3) halaman perbandingan harga — menyiratkan perbandingan yang belum layak dengan data terbatas; (4) halaman khusus — paling sederhana; (5) kombinasi — lingkup lebih besar.
- **Keuntungan halaman khusus**: sederhana, mudah dipahami, tidak memerlukan pemetaan resep, melindungi alur rekomendasi dan file pengguna.
- **Kekurangan**: pengguna perlu berpindah halaman; belum terhubung ke resep tertentu.
- **Risiko**: harga campur dengan biaya resep; label `DISPLAY_ONLY` tidak jelas; data kedaluwarsa/simulasi tampil sebagai nyata.
- **Rekomendasi**: halaman khusus "Harga Warung (Referensi)" berlabel `DISPLAY_ONLY` permanen; tampilkan menu, warung, wilayah administratif, porsi, harga, tanggal, status, sumber; tampilkan **"Belum tersedia"** bila tidak ada data layak; data `SIMULASI` tidak boleh tampil sebagai data nyata. Detail resep dan meal planner tidak diubah. Integrasi lain ditunda.
- **Konsekuensi operasional**: tidak perlu menyentuh `meal-plan-results.tsx`; implementasi UI menyusul pada stage terpisah.
- **Status persetujuan**: `NEEDS_USER_APPROVAL`.

## DEC-08 — Metode Survei Primer
- **Masalah yang harus diselesaikan**: perlu cara mengumpulkan harga aktual yang akurat, hemat biaya, dapat diverifikasi, dan beretika.
- **Usulan awal**: kombinasi observasi langsung + wawancara singkat terstruktur + dokumentasi daftar harga bila diizinkan; bukti transaksi opsional.
- **Alternatif**: observasi langsung saja (bergantung papan harga); wawancara saja (bergantung ingatan/klaim); dokumentasi saja (tidak semua warung punya daftar harga); bukti transaksi saja (butuh pembelian); kombinasi.
- **Keuntungan kombinasi**: verifikasi silang harga/porsi, tetap murah, tidak mewajibkan pembelian, dapat diulang.
- **Kekurangan**: butuh waktu wawancara singkat dan pelatihan; sebagian warung tidak punya papan harga.
- **Risiko**: jawaban tidak konsisten; dokumentasi tanpa izin; menganggap transaksi wajib; pencarian daring dianggap survei.
- **Rekomendasi**: metode standar `KOMBINASI` — observasi menu/harga yang terlihat + wawancara singkat terstruktur untuk konfirmasi harga dan porsi + foto/dokumentasi hanya dengan izin. Bukti transaksi dipakai hanya bila tersedia secara sukarela, bukan syarat. Pencarian daring bukan pengganti survei primer. Metode dicatat di `observation_method`; harga tidak jelas jangan ditebak.
- **Konsekuensi operasional**: pelatihan singkat, formulir ringkas, izin lisan, berbagi tugas enumerator/verifikator. Tidak ada pengumpulan data nyata pada stage ini.
- **Status persetujuan**: `NEEDS_USER_APPROVAL`.
