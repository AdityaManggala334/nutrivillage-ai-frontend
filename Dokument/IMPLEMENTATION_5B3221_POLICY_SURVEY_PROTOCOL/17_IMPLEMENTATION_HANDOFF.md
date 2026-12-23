# 17 — Serah Terima Implementasi (Rencana, Belum Dikerjakan)

Status: **RENCANA — TIDAK ADA IMPLEMENTASI PADA STAGE INI** | Bergantung pada persetujuan DEC-01 s.d. DEC-08

## 1. Tujuan
Memberikan panduan bagi stage implementasi berikutnya agar kebijakan dan protokol stage ini diterjemahkan tanpa mengubah mesin rekomendasi, tanpa merusak DB, dan tanpa melanggar privasi. Dokumen ini bukan izin untuk mulai implementasi.

## 2. Prasyarat sebelum implementasi
- DEC-01 s.d. DEC-08 disetujui pengguna (atau keputusan alternatif tertulis).
- Rencana penyimpanan bukti & retensi (DEC-03) dan RBAC (DEC-05) disetujui.
- Persetujuan prinsip migration aditif (DEC-04) dan desain UI (DEC-07).
- Pilot (opsional) telah dievaluasi atau pengguna memutuskan urutan pilot vs implementasi.
- Baseline DB terbaru diambil dan backup terverifikasi.

## 3. Cakupan implementasi yang diusulkan (stage terpisah)
1. **Skema aditif `market_*`** (setelah DEC-04): tabel warung, menu, observasi harga, bukti, riwayat status, komponen menu. Tidak mengubah/menghapus tabel lama.
2. **Validasi input** sesuai kamus data: 9 kategori menu, `vendor_type=WARUNG_MAKAN`, NULL diizinkan, larangan 0 untuk berat/item_count, aturan wilayah.
3. **Alur status**: UNVERIFIED → REVIEWED/REJECTED; REVIEWED → VERIFIED (kriteria) / REJECTED; EXPIRED dihitung; NOT_AVAILABLE sebagai status tampilan.
4. **RBAC**: Administrator, Petugas Pencatat Survei, Verifikator, Masyarakat Umum, Petugas SPPG (baca-saja). Akses bukti mentah terbatas dan tercatat.
5. **API `DISPLAY_ONLY`**: baca observasi layak tampil; kelompok sebanding untuk rentang dengan jumlah observasi/warung; tanpa mean/median pada pilot; tampilkan tanggal/status/porsi/sumber.
6. **UI halaman khusus** "Harga Warung (Referensi)" berlabel `DISPLAY_ONLY`; "Belum tersedia" bila kosong; tidak menyentuh `meal-plan-results.tsx` atau detail resep.
7. **Penyimpanan bukti privat**: lokasi terbatas, referensi internal, redaksi, prosedur retensi/hapus.
8. **Audit**: log keputusan verifikasi, akses bukti, pengecualian pemisahan tugas.

## 4. Batasan yang tidak boleh dilanggar
- Jangan mengubah bobot/rumus/normalisasi SAW, gizi, biaya resep, GGL, alokasi energi/anggaran sesi, safety gate, ranking, kelayakan, algoritma rekomendasi.
- Harga warung **bukan** input SAW/pengganti biaya resep; hanya `DISPLAY_ONLY`.
- Jangan mengubah `src/components/meal-plan-results.tsx` tanpa persetujuan eksplisit.
- Jangan menjalankan migration/INSERT/UPDATE/DELETE/DROP/TRUNCATE/seed/reset/import pada DB aktif dalam stage dokumen; migration hanya di stage implementasi dengan backup/preflight/validasi/uji DB terisolasi.
- Jangan menampilkan data `SIMULASI` sebagai data nyata.
- Jangan mengarang/menaksir data; jangan mengubah NULL→0, UNKNOWN→SAFE.

## 5. Kriteria selesai implementasi (usulan)
- Semua validasi kamus data diuji dengan DB terisolasi.
- Alur status dan RBAC teruji; tidak ada self-verification yang menghasilkan `VERIFIED`.
- API/UI hanya menampilkan data layak; label `DISPLAY_ONLY` terlihat; "Belum tersedia" berfungsi.
- Regresi memastikan tidak ada perubahan output SAW/gizi/biaya resep.
- Backup/restore dan rollback migration terbukti pada DB uji terisolasi.
- Checklist privasi & akses lulus.

## 6. Urutan kerja yang disarankan
1. Kunci keputusan & perbarui dokumen.
2. Implementasi skema + validasi + tes DB terisolasi.
3. API baca `DISPLAY_ONLY` + logika kelompok sebanding.
4. UI halaman khusus.
5. Penyimpanan bukti/retensi + audit.
6. Uji menyeluruh + tinjauan privasi; baru rilis/internal pilot terbatas.

## 7. Hal yang belum diputuskan
- Nama kolom/DDL final, pilihan teknologi penyimpanan bukti, mekanisme autentikasi peran, desain UI final, dan apakah pilot mendahului implementasi. Semua menunggu pengguna.
