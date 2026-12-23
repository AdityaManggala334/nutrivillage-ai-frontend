# 12 — Privasi dan Etika

Status: **DRAF — KEBIJAKAN BELUM DISETUJUI** (lihat DEC-03, DEC-05) | Artefak: `artifacts/privacy_checklist.csv`

## 1. Tujuan
Mengumpulkan data harga dan porsi seminimal mungkin, menghormati pemilik/penjaga warung, dan melindungi bukti dari penyalahgunaan. Kebijakan ini belum final dan tidak boleh dianggap memenuhi peraturan hukum tertentu tanpa telaah lanjutan.

## 2. Prinsip
- **Izin sebelum observasi/foto**: jelaskan tujuan singkat; minta izin; hormati penolakan tanpa menekan.
- **Minimalisasi data**: hanya field formulir A–G; tidak mengumpulkan data pribadi yang tidak perlu.
- **Larangan data pribadi**: jangan memotret/mencatat wajah, NIK, nomor telepon pribadi, pelat kendaraan, atau nama pribadi (nama usaha boleh).
- **Bukti tidak publik**: tidak diunggah ke situs/media publik; hanya di penyimpanan terbatas.
- **Akses terbatas**: hanya peran berwenang (usulan DEC-05: Administrator dan Verifikator; pencatat terbatas pada miliknya sebelum diajukan).
- **Redaksi**: bila bukti memuat data pribadi yang tidak dapat dihindari, lakukan redaksi sebelum disimpan sebagai `REDACTED`, atau jangan gunakan dan tolak dengan `MASALAH_PRIVASI`.
- **Koreksi**: tersedia jalur koreksi data (lewat verifikator/pengelola); observasi lama tidak dihapus/ditimpa.
- **Tanpa endorsement**: survei bukan dukungan atau kerja sama komersial dengan warung; jangan menyatakan sebaliknya.
- **Tidak ada klaim kepatuhan hukum tanpa dasar**: dokumen ini tidak menyatakan "memenuhi UU X"; bila diperlukan, lakukan telaah kebijakan institusi/legal terpisah.

## 3. Informasi yang disampaikan sebelum observasi (contoh singkat)
"Halo, kami sedang mencatat harga makanan di warung untuk keperluan referensi harga warung. Boleh kami melihat daftar menu/harga dan bertanya singkat? Kami tidak perlu membeli, tidak mencatat data pribadi, dan bila Bapak/Ibu tidak mengizinkan kami tidak memotret." *(Contoh — bukan skrip wajib; final disetujui pengguna.)*

## 4. Alur persetujuan dan bukti
1. Sampaikan tujuan dan minta izin lisan.
2. Bila diizinkan, ambil catatan/foto tanpa orang/wajah/data pribadi.
3. Bila menolak, gunakan catatan observasi (tanpa foto) bila penjual tetap bersedia diwawancarai; bila menolak sepenuhnya, catat penolakan dan lanjut.
4. Catat `evidence_type`, `evidence_reference` internal, `evidence_date`, dan `privacy_review_status` (mulai `PENDING`, lalu `CLEAR`/`REDACTED`/`REJECTED` oleh pemeriksa).

## 5. Penyimpanan dan retensi (usulan — NEEDS_USER_APPROVAL)
- Bukti mentah disimpan privat dengan akses terbatas; tidak di folder publik/repositori terbuka.
- Usulan retensi bukti mentah: **12 bulan** sejak observasi, lalu dihapus/dimusnahkan terkendali kecuali perpanjangan disetujui.
- Metadata non-pribadi (harga, menu, status, tanggal, kode) dipertahankan untuk histori.
- Retensi dan prosedur hapus menunggu persetujuan DEC-03; jangan mulai pengumpulan bukti sebelum kebijakan final.
- **Retensi bukan masa berlaku harga**: masa berlaku harga diatur DEC-01 terpisah.

## 6. Hak dan keluhan
- Pemilik warung dapat menolak, meminta klarifikasi, atau mengajukan koreksi.
- Saluran koreksi/keluhan ditetapkan pengguna sebelum pilot; tidak boleh mengandaikan sudah ada.
- Bila terdapat kesalahan data yang sudah tampil, koreksi dilakukan lewat observasi baru dan status lama ditandai/revisi audit.

## 7. Akses dan audit
- Usulan RBAC: Administrator (audit terbatas), Verifikator (sesuai tugas), Pencatat (miliknya sebelum diajukan), Masyarakat Umum (hanya baca data layak tampil), Petugas SPPG (baca-saja; tidak otomatis berwenang mengelola harga warung).
- Akses bukti mentah dicatat untuk audit; tidak ada hard delete data audit.
- Pelanggaran privasi ditangani dan didokumentasikan; data terkait ditolak/ditarik dari tampilan.

## 8. Checklist praktis
Gunakan `artifacts/privacy_checklist.csv` (P-01 s.d. P-15) sebelum, selama, dan setelah survei. Butir yang belum dapat dipenuhi harus diselesaikan atau dieskalasi sebelum pilot.

## 9. Keterbatasan
- Tidak ada telaah hukum formal pada stage ini.
- Kebijakan retensi, akses, dan saluran koreksi masih menunggu persetujuan pengguna (DEC-03, DEC-05).
- Tidak ada data pribadi atau bukti nyata yang dikumpulkan pada stage ini; contoh hanya `SIMULASI`.
