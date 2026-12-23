# 08 — Metode Observasi

Status: **DRAF — BELUM DILAKSANAKAN** | Terkait: DEC-08, `05_SURVEY_PROTOCOL.md`

## 1. Prinsip
Metode harus dapat diverifikasi, tidak mengarang, dan menghormati izin. Semua metode mencatat nilai `observation_method` pada bagian A formulir. Pencarian daring atau data sekunder **bukan** survei primer dan tidak boleh disajikan sebagai hasil survei stage ini.

## 2. Pilihan metode
| Nilai `observation_method` | Yang dilakukan | Kelebihan | Keterbatasan | Kapan dipakai |
|---|---|---|---|---|
| `OBSERVASI_LANGSUNG` | Melihat papan/daftar harga atau menu di warung | Objektif bila tertera; tidak mengganggu | Tidak semua warung mencantumkan harga | Bila harga/menu terlihat jelas |
| `WAWANCARA_SINGKAT` | Bertanya singkat terstruktur ke penjaga/pemilik | Menjangkau warung tanpa papan harga | Bergantung ingatan/klaim; perlu konfirmasi | Tidak ada papan harga atau ada ketidakjelasan |
| `DOKUMENTASI_DAFTAR_HARGA` | Memotret/menyalin daftar harga dengan izin | Bukti kuat | Hanya dengan izin; risiko privasi bila memuat data pribadi | Papan/daftar harga tersedia dan diizinkan |
| `KOMBINASI` | Observasi langsung + wawancara singkat + dokumentasi berizin | Saling konfirmasi; tidak wajib membeli | Butuh waktu/pelatihan | **Rekomendasi utama** |
| `BUKTI_TRANSAKSI` | Struk/nota sukarela bila tersedia | Bukti transaksi kuat | Tidak tersedia bila tidak membeli; bukan syarat | Bila tersedia secara sukarela |
| `LAINNYA` | Metode lain yang sah | Fleksibel | Harus dijelaskan di `notes` | Jarang; perlu persetujuan |

## 3. Prosedur kombinasi yang disarankan (DEC-08)
1. **Izin singkat**: jelaskan tujuan, minta izin observasi dan foto.
2. **Observasi**: catat nama menu asli, kategori, deskripsi, harga yang tertera, satuan, kondisi, dan porsi.
3. **Wawancara singkat terstruktur** (bila perlu): konfirmasi harga, isi paket, ukuran porsi, apakah harga promo/bersyarat.
4. **Dokumentasi berizin**: foto papan/menu tanpa wajah/data pribadi, atau catatan observasi bila foto ditolak.
5. **Bukti transaksi sukarela**: hanya bila pembeli/penjaga memberikannya; tidak mendorong pembelian.
6. **Isi formulir**: tandai `observation_method`; catat ketidakpastian di `notes`.

## 4. Aturan konfirmasi dan ketidakjelasan
- Bila papan harga dan jawaban penjaga berbeda, jangan memilih angka secara diam-diam; catat perbedaan di `notes` dan serahkan ke verifikator.
- Bila harga tidak jelas atau menu tidak dapat diidentifikasi, jangan mengisi angka tebakan; observasi dapat ditolak (`HARGA_TIDAK_JELAS` / `MENU_TIDAK_DAPAT_DIIDENTIFIKASI`).
- Promo/bersyarat dicatat `PROMO`/`CONDITIONAL`; jangan digabung dengan `NORMAL`.
- Porsi: catat deskripsi faktual. `portion_weight_g` hanya bila ditimbang/diketahui dari label; jika tidak, NULL dan `TIDAK_DIUKUR`.

## 5. Izin, etika, dan larangan
- Minta izin sebelum observasi/foto; hormati penolakan dan catat.
- Jangan memotret orang tanpa kebutuhan/izin; jangan mencatat telepon, NIK, atau data pribadi.
- Jangan menekan, jangan berpura-pura membeli untuk memaksa data, jangan menguntit.
- Jangan mengarang bukti atau memakai foto warung lain.
- Jangan memakai pencarian daring sebagai pengganti kunjungan lapangan.

## 6. Pelatihan singkat enumerator
- Latihan mengisi formulir, memilih kategori menu, membedakan harga normal/promo, mengisi NULL dengan benar, dan meminta izin.
- Simulasi pengisian memakai contoh berlabel `SIMULASI`; tidak boleh dilatih dengan data karangan yang disajikan sebagai nyata.

## 7. Bukti dan penilaian metode
Metode dicatat per observasi. Verifikator memeriksa kesesuaian metode dengan `evidence_type` (mis. `DOKUMENTASI_DAFTAR_HARGA` seharusnya punya foto/daftar; `WAWANCARA_SINGKAT` punya catatan). Ketidaksesuaian dapat menjadi alasan `BUKTI_TIDAK_SESUAI`.
