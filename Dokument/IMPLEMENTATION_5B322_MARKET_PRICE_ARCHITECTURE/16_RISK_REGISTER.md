# 16 — Risk Register

Status: **VERIFIED (register)** | Daftar lengkap 17 risiko: `artifacts/risk_register.csv`

## Risiko prioritas tinggi
| ID | Risiko | Kemungkinan | Dampak | Mitigasi kunci |
|---|---|---|---|---|
| R-01 | Data harga tidak representatif | Tinggi | Tinggi | Tampilkan cakupan & jumlah penyedia; larang klaim generalisasi; kelompok sebanding |
| R-02 | Perbedaan porsi | Tinggi | Tinggi | Deskripsi porsi wajib, `menu_form`, berat NULL bila tak diukur |
| R-03 | Nama menu ambigu | Sedang | Tinggi | Nama asli + standar; mapping berbukti; tolak komposisi beda |
| R-04 | Harga tidak mutakhir | Tinggi | Sedang | Kebijakan EXPIRED + tanggal survei + label riwayat |
| R-05 | Sumber tidak dapat diverifikasi | Sedang | Tinggi | Bukti wajib; batasi UNVERIFIED; REJECTED bila bukti kurang |
| R-09 | Kebocoran data pribadi | Rendah–Sedang | Tinggi | Redaksi, hash, akses terbatas, larang data pribadi berlebih |
| R-10 | Bias geografis | Tinggi | Sedang | Pisahkan Kab/Kota; target sampel per wilayah; tampilkan cakupan |
| R-12 | Kontaminasi proxy ke lokal | Sedang | Tinggi | `wilayah_operasional` eksplisit; default lokal; larang penggabungan |
| R-13 | Salah pemakaian oleh SAW/biaya resep | Rendah | Tinggi | Domain terpisah, DISPLAY_ONLY, tanpa relasi ke service rekomendasi |

## Risiko lain (ringkas)
- R-06 penjual tutup/pindah; R-07 paket menu berubah; R-08 duplikasi observasi; R-11 presisi semu rata-rata; R-14 kesalahan input harga; R-15 bukti usang/hilang; R-16 status ganda tidak konsisten; R-17 penyalahgunaan peran petugas.
- Semua berstatus TERBUKA dan ditangani lewat kebijakan/validasi desain; beberapa memerlukan persetujuan pengguna (R-04 terkait DEC-01, R-09 DEC-03, R-17 DEC-05).

## Pemilik & peninjauan
- Pemilik risiko: pengelola data/produk NutriVillage AI. Peninjauan ulang wajib sebelum implementasi, setelah pilot survei, dan berkala setelah rilis.
