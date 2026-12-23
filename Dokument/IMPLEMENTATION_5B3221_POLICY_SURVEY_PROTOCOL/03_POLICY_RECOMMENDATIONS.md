# 03 — Rekomendasi Kebijakan Terpadu

Semua usulan di bawah berstatus **NEEDS_USER_APPROVAL** kecuali butir yang dinyatakan ditetapkan pengguna pada brief. Tidak ada usulan yang diubah menjadi `APPROVED` oleh stage ini.

## 1. Kebijakan yang sudah ditetapkan pengguna
- **Kategori penjual tunggal**: `WARUNG_MAKAN` saja; tidak ada kategori terpisah untuk kantin sekolah, kantin kampus, katering, pedagang makanan, penyedia institusional, atau jenis usaha lain.
- **Pemisahan konsep harga**: biaya masak sendiri (resep × harga bahan) dan harga beli siap santap (`DISPLAY_ONLY`) tidak dicampur atau saling menggantikan.
- **Larangan perubahan mesin**: tidak mengubah SAW, normalisasi, gizi, GGL, biaya resep, alokasi sesi, safety gate, ranking, atau kelayakan.
- **Tanpa data nyata**: stage ini tidak melakukan survei dan tidak mengarang data; contoh harus berlabel SIMULASI.

## 2. Rekomendasi kebijakan (usulan)
| Bidang | Rekomendasi | Status |
|---|---|---|
| Masa berlaku harga | 90 hari kalender sejak `observed_at` untuk harga terkini; setelahnya `EXPIRED` sebagai riwayat berlabel; tutup/perubahan menu -> EXPIRED segera; verifikasi ulang = observasi baru | NEEDS_USER_APPROVAL (DEC-01) |
| Pencatat/verifikator | Pemisahan peran; `REVIEWED` setelah pemeriksaan verifikator yang berbeda dari pencatat; `VERIFIED` hanya bila kriteria independen; pengecualian dicatat/diaudit | NEEDS_USER_APPROVAL (DEC-02) |
| Privasi/retensi | Bukti privat, minimal data, redaksi, akses terbatas; usulan bukti mentah 12 bulan dan metadata non-pribadi dipertahankan; tanpa klaim kepatuhan hukum | NEEDS_USER_APPROVAL (DEC-03) |
| Database | Migration aditif tabel `market_*` ditunda; wajib backup/preflight/validasi/uji terisolasi; tanpa perubahan tabel lama | NEEDS_USER_APPROVAL (DEC-04) |
| Hak akses | RBAC least privilege; Administrator, Pencatat, Verifikator, Masyarakat Umum, Petugas SPPG baca-saja; akses bukti mentah terbatas; tanpa hard delete | NEEDS_USER_APPROVAL (DEC-05) |
| Statistik | Pilot tanpa mean/median; observasi individual; rentang hanya kelompok sebanding; tampilkan n dan jumlah warung; data EXPIRED hanya riwayat | NEEDS_USER_APPROVAL (DEC-06) |
| Penempatan UI | Halaman khusus "Harga Warung (Referensi)" sebagai MVP, label `DISPLAY_ONLY`, "Belum tersedia" bila kosong; tidak menyentuh meal planner/detail resep | NEEDS_USER_APPROVAL (DEC-07) |
| Metode survei | `KOMBINASI`: observasi langsung + wawancara singkat + dokumentasi dengan izin; bukti transaksi opsional; daring bukan survei primer | NEEDS_USER_APPROVAL (DEC-08) |
| Wilayah | Pilot hanya Kabupaten Madiun dan Kota Madiun, keduanya `MADIUN_LOCAL`; asal administratif tersimpan terpisah; data luar tidak diterima sebagai lokal | Ditetapkan dalam brief + teknis turunan; pelaksanaan perlu persetujuan lokasi |
| Kategori menu | 9 kategori: MAKANAN_LENGKAP, MAKANAN_POKOK, LAUK_HEWANI, LAUK_NABATI, SAYURAN, BUAH, MAKANAN_RINGAN, MINUMAN, OTHER | Ditetapkan pengguna |
| Sampling | Non-probabilitas eksploratif, kuota wilayah/tipe lokasi, menu dipilih dengan aturan transparan; tidak mengklaim representatif | NEEDS_USER_APPROVAL (PILOT) |
| Status data | Tersimpan: UNVERIFIED, REVIEWED, VERIFIED, REJECTED; efektif: + EXPIRED; tampilan: NOT_AVAILABLE/"Belum tersedia"; tanpa mengubah NULL jadi 0 | NEEDS_USER_APPROVAL (kebijakan terkait) |
| Formulir | 35 field sesuai brief; kode anonim; field verifikasi diisi verifikator; versi cetak dan CSV tersedia | NEEDS_USER_APPROVAL (formulir) |

## 3. Ringkasan operasional
1. Enumerator mengamati warung `WARUNG_MAKAN` di Kabupaten/Kota Madiun, mencatat satu menu–satu porsi–satu harga per observasi, dengan bukti berizin.
2. Data masuk sebagai `UNVERIFIED`; verifikator berbeda memeriksa bukti, konsistensi, duplikasi, privasi, dan wilayah.
3. Data diterima sebagai `REVIEWED` (atau `VERIFIED` bila kriteria independen); ditolak menjadi `REJECTED` dengan alasan; dikembalikan tetap `UNVERIFIED` dengan catatan.
4. Harga hanya ditampilkan sebagai referensi `DISPLAY_ONLY` di halaman khusus; "Belum tersedia" bila kosong; tidak masuk SAW, gizi, biaya resep, anggaran, atau meal planner.
5. Semua perubahan status dan koreksi meninggalkan jejak audit; observasi lama tidak ditimpa/dihapus.
